import type { ChatReply, HistoryMessage } from "../domain.js";
import { withRetry } from "./retry.js";

interface GroqChatResponse {
  choices?: { message?: { content?: string | null } }[];
}

export class GroqChatClient {
  constructor(
    private readonly apiKey: string,
    private readonly model: string,
    private readonly reasoningEffort: string,
  ) {}

  async complete(systemPrompt: string, history: HistoryMessage[], input: string): Promise<ChatReply> {
    const payload: Record<string, unknown> = {
      model: this.model,
      messages: [
        { role: "system", content: systemPrompt },
        ...history,
        { role: "user", content: input },
      ],
      max_tokens: 250,
      response_format: { type: "json_object" },
    };
    if (this.reasoningEffort) payload.reasoning_effort = this.reasoningEffort;

    const data = await withRetry(async () => {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw Object.assign(new Error(await response.text()), { status: response.status });
      }
      return (await response.json()) as GroqChatResponse;
    });

    return parseChatReply(data.choices?.[0]?.message?.content ?? "");
  }
}

function parseChatReply(raw: string): ChatReply {
  try {
    const parsed = JSON.parse(raw) as { reply?: unknown; explanation?: unknown };
    const reply = String(parsed.reply ?? "").trim();
    const explanation = String(parsed.explanation ?? "").trim();
    return {
      reply: reply || "How... interesting. Say something else.",
      explanation,
    };
  } catch {
    return { reply: raw.trim() || "How... interesting. Say something else.", explanation: "" };
  }
}
