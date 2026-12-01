import { InlineKeyboard } from "grammy";
import { LEVELS, type Level } from "../domain.js";

export const START_TEXT = "Oh. You're here. Say something in English and I'll listen. Carefully.";

export function levelText(level: Level): string {
  return `Level ${level.toUpperCase()}. I'll tease you at that speed. Say something in English.`;
}

export function levelKeyboard(): InlineKeyboard {
  const keyboard = new InlineKeyboard();
  for (const level of LEVELS) {
    keyboard.text(level.toUpperCase(), `level:${level}`);
    if (level === LEVELS[1]) keyboard.row();
  }
  return keyboard;
}

export function botCommands() {
  return [
    { command: "start", description: "Start over" },
    { command: "reset", description: "Clear conversation" },
    { command: "level", description: "Set A1 / A2 / B1 / B2" },
  ];
}
