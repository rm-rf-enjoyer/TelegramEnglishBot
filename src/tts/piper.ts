import { readFile } from "node:fs/promises";
import * as ort from "onnxruntime-node";
import piperPhonemize from "piper-phonemize";
import type { TtsEngine } from "./engine.js";

interface PiperConfig {
  audio: { sample_rate: number };
  inference: { noise_scale: number; length_scale: number; noise_w: number };
  phoneme_id_map: Record<string, number[]>;
}

function concat(chunks: Float32Array[]): Float32Array {
  const length = chunks.reduce((total, chunk) => total + chunk.length, 0);
  const result = new Float32Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}

function pcmToWav(samples: Float32Array, sampleRate: number): Buffer {
  const buffer = Buffer.alloc(44 + samples.length * 2);
  buffer.write("RIFF", 0, "ascii");
  buffer.writeUInt32LE(36 + samples.length * 2, 4);
  buffer.write("WAVE", 8, "ascii");
  buffer.write("fmt ", 12, "ascii");
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36, "ascii");
  buffer.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    const value = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(value * 32767), 44 + i * 2);
  }
  return buffer;
}

export class Piper implements TtsEngine {
  private constructor(
    private readonly session: ort.InferenceSession,
    private readonly config: PiperConfig,
  ) {}

  static async load(modelPath: string, configPath: string): Promise<Piper> {
    const config = JSON.parse(await readFile(configPath, "utf8")) as PiperConfig;
    const session = await ort.InferenceSession.create(modelPath, {
      executionProviders: ["cpu"],
      graphOptimizationLevel: "all",
    });
    return new Piper(session, config);
  }

  private phonemesToIds(phonemes: string[]): BigInt64Array {
    const idMap = this.config.phoneme_id_map;
    const ids: bigint[] = [];
    const append = (phoneme: string) => {
      for (const id of idMap[phoneme] ?? []) ids.push(BigInt(id));
    };
    append("^");
    append("_");
    for (const phoneme of phonemes) {
      append(phoneme);
      append("_");
    }
    append("$");
    return BigInt64Array.from(ids);
  }

  async synthesize(text: string): Promise<Buffer> {
    const sentences = piperPhonemize.phonemizeToString(text, "en-us") ?? [text];
    const chunks: Float32Array[] = [];
    for (const sentence of sentences) {
      const phonemes = Array.from(sentence.normalize("NFD"));
      const ids = this.phonemesToIds(phonemes);
      const output = await this.session.run({
        input: new ort.Tensor("int64", ids, [1, ids.length]),
        input_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(ids.length)]), [1]),
        scales: new ort.Tensor("float32", Float32Array.from([
          this.config.inference.noise_scale,
          this.config.inference.length_scale,
          this.config.inference.noise_w,
        ]), [3]),
      });
      const data = output.output.data;
      chunks.push(data instanceof Float32Array ? data : Float32Array.from(data as ArrayLike<number>));
    }
    return pcmToWav(concat(chunks), this.config.audio.sample_rate);
  }
}
