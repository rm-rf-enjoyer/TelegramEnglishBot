import { isLevel, LEVELS, type Level } from "./domain.js";

interface AppConfig {
  botToken: string;
  groqKey: string;
  chatModel: string;
  sttModel: string;
  voice: string;
  reasoningEffort: string;
  historyLimit: number;
  defaultLevel: Level;
  modelPath: string;
  configPath: string;
}

function readFirst(env: NodeJS.ProcessEnv, names: string[], label: string): string {
  for (const name of names) {
    const value = env[name]?.trim();
    if (value) return value;
  }
  throw new Error(`Add ${label} to .env`);
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const botToken = readFirst(env, ["BOT_TOKEN", "TOKEN"], "BOT_TOKEN");
  const groqKey = readFirst(env, ["GROQ_KEY", "GROK_KEY"], "GROQ_KEY");
  const voice = env.PIPER_VOICE?.trim() || "glados_piper_medium";
  const defaultLevel = (env.DEFAULT_LEVEL ?? "a1").trim().toLowerCase();

  if (!isLevel(defaultLevel)) {
    throw new Error(`DEFAULT_LEVEL must be one of: ${LEVELS.join(", ")}`);
  }

  const historyLimit = Number.parseInt(env.HISTORY_LIMIT ?? "16", 10);
  if (!Number.isInteger(historyLimit) || historyLimit <= 0) {
    throw new Error("HISTORY_LIMIT must be a positive integer");
  }

  return {
    botToken,
    groqKey,
    chatModel: env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b",
    sttModel: env.STT_MODEL?.trim() || "whisper-large-v3-turbo",
    voice,
    reasoningEffort: env.REASONING_EFFORT ?? "low",
    historyLimit,
    defaultLevel,
    modelPath: `models/${voice}.onnx`,
    configPath: `models/${voice}.onnx.json`,
  };
}
