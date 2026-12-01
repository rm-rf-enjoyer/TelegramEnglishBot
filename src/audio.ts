import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export class AudioConverter {
  async toWav(input: string, output: string): Promise<void> {
    await this.ffmpeg(["-i", input, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", output]);
  }

  async toOgg(input: string, output: string): Promise<void> {
    await this.ffmpeg(["-i", input, "-c:a", "libopus", "-b:a", "64k", output]);
  }

  private async ffmpeg(args: string[]): Promise<void> {
    await execFileAsync("ffmpeg", ["-y", "-loglevel", "error", ...args]);
  }
}
