import { InputFile, type Context } from "grammy";
import type { GroqChatClient } from "../clients/groqChat.js";
import { buildSystemPrompt } from "../prompts.js";
import type { ConversationStore } from "../state.js";
import type { VoiceSynthesizer } from "../tts/voice.js";

export interface ReplyDeps {
  store: ConversationStore;
  chat: GroqChatClient;
  voice: VoiceSynthesizer;
}

export async function respond(ctx: Context, text: string, deps: ReplyDeps): Promise<void> {
  const userId = ctx.from?.id ?? 0;
  const result = await deps.chat.complete(
    buildSystemPrompt(deps.store.getLevel(userId)),
    deps.store.getHistory(userId),
    text,
  );
  deps.store.append(userId, text, result);

  await ctx.reply(result.reply);
  await ctx.replyWithVoice(new InputFile(await deps.voice.toOgg(result.reply), "reply.ogg"));
  if (result.explanation) await ctx.reply(result.explanation);
}
