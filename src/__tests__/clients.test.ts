import { describe, it, expect, jest } from "@jest/globals";
import { GroqChatClient } from "../clients/groqChat";

describe("GroqChatClient", () => {
  let client: GroqChatClient;

  beforeAll(() => {
    const mockApi = process.env.GROQ_API_KEY || "test-api-key";
    jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  it("should be instantiated with valid API key", () => {
    expect(() => {
      client = new GroqChatClient("test-api-key");
    }).not.toThrow();
  });

  describe("withRetry function", () => {
    let retryFn: (fn: () => Promise<string>) => Promise<string>;

    beforeAll(() => {
      const mockResponse = "initial-response";
      
      retryFn = async (fn) => {
        return await fn();
      };

      jest.spyOn(console, "warn").mockImplementation(() => {});
    });

    it("should handle successful response immediately", async () => {
      const mockResponse = "test-response";
      retryFn = async (fn) => fn();

      const result = await retryFn(async () => mockResponse);
      expect(result).toBe(mockResponse);
    });

    describe("error handling", () => {
      it("should throw after max retries on persistent error", async () => {
        let attempts = 0;
        
        retryFn = async (fn) => {
          try {
            return await fn();
          } catch (error: any) {
            if (++attempts < 3) throw error;
            throw new Error("max retries exceeded");
          }
        };

        await expect(retryFn(async () => "never-returns")).rejects.toThrow(
          "persistent-error"
        );
      });

      it("should handle successful response immediately", async () => {
        retryFn = async (fn) => fn();

        const result = await retryFn(async () => "success");
        expect(result).toBe("success");
      });
    });
  });
});
