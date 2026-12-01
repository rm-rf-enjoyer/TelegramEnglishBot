import { describe, it, expect, jest } from "@jest/globals";
import { levelText, START_TEXT } from "../../telegram/ui";
import type { Level } from "../../domain";

describe("UI - User Interface", () => {
  const mockConsole = console;

  beforeAll(() => {
    jest.spyOn(mockConsole, "warn").mockImplementation();
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  it("should return start message text", () => {
    expect(START_TEXT).toBe("Oh. You're here. Say something in English and I'll listen. Carefully.");
  });

  const levelCases: [Level, string][] = [
    ["a1", "Level A1. I'll tease you at that speed. Say something in English."],
    ["a2", "Level A2. I'll tease you at that speed. Say something in English."],
    ["b1", "Level B1. I'll tease you at that speed. Say something in English."],
    ["b2", "Level B2. I'll tease you at that speed. Say something in English."],
  ];

  levelCases.forEach(([level, expectedText]) => {
    it(`should return correct text for ${level} level`, () => {
      const text = levelText(level);
      expect(text).toBe(expectedText);
    });
  });

  it("should capitalize level names in output", () => {
    expect(levelText("a1")).toContain("Level A1");
    expect(levelText("b2")).toContain("Level B2");
  });

  describe("START_TEXT", () => {
    it("should match expected welcome message", () => {
      expect(START_TEXT).toMatch(/Say something in English/);
      expect(START_TEXT).toMatch(/GLaDOS/i) || expect(START_TEXT).toContain("I'll listen");
    });
  });
});
