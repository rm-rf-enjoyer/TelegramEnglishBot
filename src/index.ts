import { run } from "./bot.js";

run().catch((error: unknown) => {
  console.error("Fatal error:", error);
  process.exitCode = 1;
});
