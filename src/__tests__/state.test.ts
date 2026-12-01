import { describe, it, expect } from "@jest/globals";

describe("State - Conversation Store", () => {
  const MAX_HISTORY = 20;

  class MockConversationStore {
    private history: string[];
    private level: string;

    constructor(level: string) {
      this.level = level;
      this.history = [];
    }

    add(message: string): void {
      if (this.history.length >= MAX_HISTORY) {
        this.shift();
      }
      this.history.push(message);
    }

    shift(): void {
      this.history.shift();
    }

    getHistory(): string[] {
      return [...this.history];
    }

    clear(): void {
      this.history = [];
    }

    getLevel(): string {
      return this.level;
    }
  }

  it("should store messages up to max history", () => {
    const store = new MockConversationStore("b1");
    for (let i = 0; i < MAX_HISTORY + 5; i++) {
      store.add(`message-${i}`);
    }

    expect(store.getHistory()).toHaveLength(MAX_HISTORY);
  });

  it("should maintain message order", () => {
    const store = new MockConversationStore("b1");
    store.add("first");
    store.add("second");
    store.add("third");

    expect(store.getHistory()).toEqual(["first", "second", "third"]);
  });

  it("should clear history when reset command is called", () => {
    const store = new MockConversationStore("b1");
    store.add("message-1");
    store.clear();

    expect(store.getHistory().length).toBe(0);
  });

  describe("level persistence", () => {
    it("should preserve level across additions", () => {
      const store = new MockConversationStore("a2");
      store.add("msg");
      expect(store.getLevel()).toBe("a2");
    });
  });

  describe("empty state", () => {
    it("should have empty history initially", () => {
      const store = new MockConversationStore("b1");
      expect(store.getHistory()).toEqual([]);
    });

    it("should return correct level for empty store", () => {
      const store = new MockConversationStore("a1");
      expect(store.getLevel()).toBe("a1");
    });
  });
});
