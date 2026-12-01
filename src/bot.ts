import "dotenv/config";
import { Bot } from "grammy";
import { AudioConverter } from "./audio.js";
import { GroqChatClient } from "./clients/groqChat.js";
import { GroqTranscriber } from "./clients/groqTranscribe.js";
import { loadConfig } from "./config.js";
import { ConversationStore } from "./state.js";
import { registerHandlers } from "./telegram/handlers.js";
import { botCommands } from "./telegram/ui.js";
import { Piper } from "./tts/piper.js";
import { VoiceSynthesizer } from "./tts/voice.js";

async function createBot(): Promise<Bot> {
  const config = loadConfig();
  const store = new ConversationStore(config.historyLimit, config.defaultLevel);
  const chat = new GroqChatClient(config.groqKey, config.chatModel, config.reasoningEffort);
  const transcriber = new GroqTranscriber(config.groqKey, config.sttModel);
  const audio = new AudioConverter();

  console.log(`Loading GLaDOS voice: ${config.voice}`);
  const engine = await Piper.load(config.modelPath, config.configPath);
  const voice = new VoiceSynthesizer(engine, audio);

  const bot = new Bot(config.botToken);
  registerHandlers(bot, { store, chat, transcriber, voice, audio, botToken: config.botToken });
  return bot;
}

export async function run(): Promise<void> {
  const bot = await createBot();
  await bot.api.setMyCommands(botCommands());

  const stop = () => {
    void bot.stop();
  };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);

  await bot.start({
    drop_pending_updates: true,
    onStart: (info) => console.log(`Bot @${info.username} is polling`),
  });
}
