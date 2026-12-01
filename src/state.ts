import type { ChatReply, HistoryMessage, Level } from "./domain.js";

export class ConversationStore {
  private readonly history = new Map<number, HistoryMessage[]>();
  private readonly levels = new Map<number, Level>();

  constructor(
    private readonly limit: number,
    private readonly defaultLevel: Level,
  ) {}

  getLevel(userId: number): Level {
    return this.levels.get(userId) ?? this.defaultLevel;
  }

  setLevel(userId: number, level: Level): void {
    this.levels.set(userId, level);
    this.history.delete(userId);
  }

  reset(userId: number): void {
    this.history.delete(userId);
  }

  getHistory(userId: number): HistoryMessage[] {
    return [...(this.history.get(userId) ?? [])];
  }

  append(userId: number, input: string, result: ChatReply): void {
    const next: HistoryMessage[] = [
      ...this.getHistory(userId),
      { role: "user", content: input },
      { role: "assistant", content: result.reply },
    ];
    this.history.set(userId, next.slice(-this.limit));
  }
}
