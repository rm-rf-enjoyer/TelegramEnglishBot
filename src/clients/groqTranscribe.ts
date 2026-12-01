import { readFile } from "node:fs/promises";

interface TranscriptionResponse {
  text?: string;
}

export class GroqTranscriber {
  constructor(
    private readonly apiKey: string,
    private readonly model: string,
  ) {}

  async transcribe(filePath: string): Promise<string> {
    const audio = await readFile(filePath);
    const form = new FormData();
    form.append("file", new Blob([audio], { type: "audio/wav" }), "voice.wav");
    form.append("model", this.model);
    form.append("language", "en");
    form.append("response_format", "json");

    const response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}` },
      body: form,
    });
    if (!response.ok) throw new Error(await response.text());

    const data = (await response.json()) as TranscriptionResponse;
    return (data.text ?? "").trim();
  }
}
