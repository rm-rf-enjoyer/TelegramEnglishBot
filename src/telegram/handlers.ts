import { writeFile, mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { InputFile, type Bot, type Context } from "grammy";
import type { AudioConverter } from "../audio.js";
import type { GroqTranscriber } from "../clients/groqTranscribe.js";
import { isLevel, LEVELS, type Level } from "../domain.js";
import type { ConversationStore } from "../state.js";
import type { VoiceSynthesizer } from "../tts/voice.js";
import { respond, type ReplyDeps } from "./responder.js";
import { levelKeyboard, levelText, START_TEXT } from "./ui.js";

export interface HandlerDeps extends ReplyDeps {
  store: ConversationStore;
  transcriber: GroqTranscriber;
  voice: VoiceSynthesizer;
  audio: AudioConverter;
  botToken: string;
}

function userIdOf(ctx: Context): number {
  return ctx.from?.id ?? 0;
}

function parseLevel(value: string): Level | null {
  const normalized = value.trim().toLowerCase();
  return isLevel(normalized) ? normalized : null;
}

export function registerHandlers(bot: Bot, deps: HandlerDeps): void {
  bot.catch((error) => console.error("Bot error:", error));

  bot.command("start", async (ctx) => {
    const userId = userIdOf(ctx);
    deps.store.reset(userId);
    await ctx.reply(START_TEXT);
    await ctx.replyWithVoice(new InputFile(await deps.voice.toOgg(START_TEXT), "hello.ogg"));
    await ctx.reply(levelText(deps.store.getLevel(userId)), { reply_markup: levelKeyboard() });
  });

  bot.command("level", async (ctx) => {
    const userId = userIdOf(ctx);
    const level = parseLevel(ctx.match);
    if (level) deps.store.setLevel(userId, level);
    await ctx.reply(levelText(deps.store.getLevel(userId)), { reply_markup: levelKeyboard() });
  });

  for (const level of LEVELS) {
    bot.command(level, async (ctx) => {
      const userId = userIdOf(ctx);
      deps.store.setLevel(userId, level);
      await ctx.reply(levelText(level), { reply_markup: levelKeyboard() });
    });
  }

  bot.on("callback_query:data", async (ctx) => {
    const level = parseLevel(ctx.callbackQuery.data.replace(/^level:/, ""));
    if (!level) {
      await ctx.answerCallbackQuery("Unknown button");
      return;
    }
    const userId = userIdOf(ctx);
    deps.store.setLevel(userId, level);
    await ctx.answerCallbackQuery(`Level ${level.toUpperCase()}`);
    await ctx.editMessageText(levelText(level), { reply_markup: levelKeyboard() });
  });

  bot.command("reset", async (ctx) => {
    const userId = userIdOf(ctx);
    deps.store.reset(userId);
    await ctx.reply(
      `Memory wiped. Level ${deps.store.getLevel(userId).toUpperCase()} stays. How disappointing. Let's begin again.`,
    );
  });

  bot.on("message:voice", async (ctx) => {
    const file = await ctx.getFile();
    if (!file.file_path) {
      await ctx.reply("I cannot hear that. Try again.");
      return;
    }

    const response = await fetch(`https://api.telegram.org/file/bot${deps.botToken}/${file.file_path}`);
    if (!response.ok) throw new Error(`Telegram file download failed: ${response.status}`);

    const directory = await mkdtemp(join(tmpdir(), "glados-in-"));
    let text = "";
    try {
      const oggPath = join(directory, "input.ogg");
      const wavPath = join(directory, "input.wav");
      await writeFile(oggPath, Buffer.from(await response.arrayBuffer()));
      await deps.audio.toWav(oggPath, wavPath);
      text = await deps.transcriber.transcribe(wavPath);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }

    if (!text) {
      await ctx.reply("I heard nothing. Try again, slowly.");
      return;
    }
    await ctx.reply(`You said: ${text}`);
    await respond(ctx, text, deps);
  });

  bot.on("message:text", async (ctx) => {
    if (ctx.msg.text.startsWith("/")) return;
    await respond(ctx, ctx.msg.text, deps);
  });
}
