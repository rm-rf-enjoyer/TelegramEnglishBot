import { describe, it, expect } from "@jest/globals";
import { LEVELS, type Level, isLevel } from "../../domain";

describe("Domain - Levels", () => {
  it("should return all valid levels", () => {
    expect(LEVELS).toEqual(["a1", "a2", "b1", "b2"]);
  });

  it("should validate level values", () => {
    expect(isLevel("a1")).toBe(true);
    expect(isLevel("a2")).toBe(true);
    expect(isLevel("b1")).toBe(true);
    expect(isLevel("b2")).toBe(true);
    expect(isLevel("A1")).toBe(false); // case sensitive
    expect(isLevel("invalid")).toBe(false);
    expect(isLevel("")).toBe(false);
  });

  it("should reject unknown levels", () => {
    const invalidLevels = ["a0", "b0", "c1", "x", null, undefined];
    for (const level of invalidLevels) {
      expect(isLevel(level)).toBe(false);
    }
  });
});
