import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import type { AudioConverter } from "../audio.js";
import type { TtsEngine } from "./engine.js";

export class VoiceSynthesizer {
  constructor(
    private readonly engine: TtsEngine,
    private readonly audio: AudioConverter,
  ) {}

  async toOgg(text: string): Promise<Buffer> {
    const clean = text.replace(/[*_`]/g, "");
    const wav = await this.engine.synthesize(clean);
    if (wav.length < 44) throw new Error("TTS engine returned invalid WAV data");

    const seconds = wav.readUInt32LE(40) / 2 / wav.readUInt32LE(24);
    console.log(`TTS ${seconds.toFixed(2)}s: ${clean}`);

    const directory = await mkdtemp(join(tmpdir(), "glados-"));
    try {
      const wavPath = join(directory, "reply.wav");
      const oggPath = join(directory, "reply.ogg");
      await writeFile(wavPath, wav);
      await this.audio.toOgg(wavPath, oggPath);
      return readFile(oggPath);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  }
}
