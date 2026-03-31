import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { LanguageModel } from "ai";
import type { ProviderId } from "../credentials/types";

export function createProvider(provider: ProviderId, model: string, apiKey: string | null): LanguageModel {
  switch (provider) {
    case "anthropic":
      return createAnthropic({ apiKey: apiKey ?? undefined })(model);
    case "openai":
      return createOpenAI({ apiKey: apiKey ?? undefined })(model);
    case "google":
      return createGoogleGenerativeAI({ apiKey: apiKey ?? undefined })(model);
    case "openrouter":
      return createOpenAI({
        apiKey: apiKey ?? undefined,
        baseURL: "https://openrouter.ai/api/v1",
      })(model);
    case "ollama":
      return createOpenAI({
        apiKey: "ollama",
        baseURL: "http://127.0.0.1:11434/v1",
      })(model);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}
