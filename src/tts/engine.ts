export interface TtsEngine {
  synthesize(text: string): Promise<Buffer>;
}
