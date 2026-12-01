export const LEVELS = ["a1", "a2", "b1", "b2"] as const;

export type Level = (typeof LEVELS)[number];

export function isLevel(value: string): value is Level {
  return (LEVELS as readonly string[]).includes(value);
}

export interface HistoryMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatReply {
  reply: string;
  explanation: string;
}
