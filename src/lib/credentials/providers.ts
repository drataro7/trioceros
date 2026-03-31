import type { ProviderId, ProviderDefinition } from "./types";

export const PROVIDERS: Record<ProviderId, ProviderDefinition> = {
  anthropic: {
    id: "anthropic",
    name: "Anthropic",
    requiresKey: true,
    keyPrefix: "sk-ant-",
    keyPattern: /^sk-ant-[a-zA-Z0-9_-]+$/,
    envVar: "TRIOCEROS_ANTHROPIC_API_KEY",
    legacyEnvVar: "ANTHROPIC_API_KEY",
    defaultModel: "claude-sonnet-4-6",
    models: [
      { provider: "anthropic", model: "claude-sonnet-4-6", displayName: "Claude Sonnet 4.6 (Recommended)" },
      { provider: "anthropic", model: "claude-opus-4-6", displayName: "Claude Opus 4.6 (Most Intelligent)" },
      { provider: "anthropic", model: "claude-haiku-4-5-20251001", displayName: "Claude Haiku 4.5 (Fastest)" },
    ],
  },
  openai: {
    id: "openai",
    name: "OpenAI",
    requiresKey: true,
    keyPrefix: "sk-",
    keyPattern: /^sk-[a-zA-Z0-9_-]+$/,
    envVar: "TRIOCEROS_OPENAI_API_KEY",
    legacyEnvVar: "OPENAI_API_KEY",
    defaultModel: "gpt-5.4-mini",
    models: [
      { provider: "openai", model: "gpt-5.4", displayName: "GPT-5.4 (Latest)" },
      { provider: "openai", model: "gpt-5.4-mini", displayName: "GPT-5.4 Mini (Recommended)" },
      { provider: "openai", model: "gpt-5.4-nano", displayName: "GPT-5.4 Nano (Fastest)" },
    ],
  },
  google: {
    id: "google",
    name: "Google",
    requiresKey: true,
    keyPrefix: "",
    keyPattern: /^[a-zA-Z0-9_-]+$/,
    envVar: "TRIOCEROS_GOOGLE_API_KEY",
    legacyEnvVar: "GOOGLE_GENERATIVE_AI_API_KEY",
    defaultModel: "gemini-2.5-flash",
    models: [
      { provider: "google", model: "gemini-3.1-pro-preview", displayName: "Gemini 3.1 Pro (Latest Preview)" },
      { provider: "google", model: "gemini-3-flash-preview", displayName: "Gemini 3 Flash (Preview)" },
      { provider: "google", model: "gemini-2.5-pro", displayName: "Gemini 2.5 Pro (Stable)" },
      { provider: "google", model: "gemini-2.5-flash", displayName: "Gemini 2.5 Flash (Recommended)" },
      { provider: "google", model: "gemini-2.5-flash-lite", displayName: "Gemini 2.5 Flash Lite (Fastest)" },
    ],
  },
  openrouter: {
    id: "openrouter",
    name: "OpenRouter",
    requiresKey: true,
    keyPrefix: "sk-or-",
    keyPattern: /^sk-or-[a-zA-Z0-9_-]+$/,
    envVar: "TRIOCEROS_OPENROUTER_API_KEY",
    legacyEnvVar: "OPENROUTER_API_KEY",
    defaultModel: "anthropic/claude-sonnet-4-20250514",
    models: [
      { provider: "openrouter", model: "anthropic/claude-sonnet-4-20250514", displayName: "Claude Sonnet 4 (via OpenRouter)" },
      { provider: "openrouter", model: "openai/gpt-4o", displayName: "GPT-4o (via OpenRouter)" },
    ],
  },
  ollama: {
    id: "ollama",
    name: "Ollama",
    requiresKey: false,
    keyPrefix: "",
    keyPattern: /^$/,
    envVar: "",
    legacyEnvVar: "",
    defaultModel: "llama3.3",
    models: [
      { provider: "ollama", model: "llama3.3", displayName: "Llama 3.3 70B" },
      { provider: "ollama", model: "qwen2.5", displayName: "Qwen 2.5" },
    ],
  },
};

export const PROVIDER_IDS = Object.keys(PROVIDERS) as ProviderId[];

export function isValidProviderId(id: string): id is ProviderId {
  return id in PROVIDERS;
}

export function getAllModels() {
  return PROVIDER_IDS.flatMap((id) => PROVIDERS[id].models);
}

export function parseModelSpec(spec: string): { provider: ProviderId; model: string } | null {
  const slash = spec.indexOf("/");
  if (slash === -1) return null;
  const provider = spec.slice(0, slash);
  const model = spec.slice(slash + 1);
  if (!isValidProviderId(provider)) return null;
  return { provider, model };
}
