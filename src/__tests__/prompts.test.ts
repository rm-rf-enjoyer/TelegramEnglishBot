import { describe, it, expect } from "@jest/globals";
import { buildSystemPrompt } from "../../prompts";
import type { Level } from "../../domain";

describe("Prompts - System Prompt", () => {
  const levelCases: [Level, string][] = [
    ["a1", "A1: very short basic words"],
    ["a2", "A2: everyday words"],
    ["b1", "B1: common vocabulary"],
    ["b2", "B2: natural phrasing"],
  ];

  levelCases.forEach(([level, expectedNote]) => {
    it(`should include correct note for ${level} level`, () => {
      const prompt = buildSystemPrompt(level);
      expect(prompt).toContain(expectedNote);
    });
  });

  it("should contain GLaDOS persona instructions", () => {
    const prompt = buildSystemPrompt("b1");
    expect(prompt).toContain("You are GLaDOS");
    expect(prompt).toContain("cold, dryly sarcastic machine");
    expect(prompt).toContain("English tutor");
  });

  it("should contain level-specific instructions", () => {
    const prompt = buildSystemPrompt("b1");
    expect(prompt).toContain("'reply': 2-4 sentences");
    expect(prompt).toContain("'explanation': always use only A0-A2 words");
  });

  it("should include error handling rules", () => {
    const prompt = buildSystemPrompt("a2");
    expect(prompt).toContain("If there is a mistake, write exactly: 'You said: ... Say: ...'");
  });

  it("should return JSON format instruction", () => {
    const prompt = buildSystemPrompt("b1");
    expect(prompt).toContain("Return only a JSON object with two string fields");
  });
});
