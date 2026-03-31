import type { LanguageModel } from "ai";
import { CredentialStore } from "../credentials/store";
import { ConfigManager } from "../credentials/config";
import { PROVIDERS } from "../credentials/providers";
import { parseModelSpec } from "../credentials/providers";
import { createProvider } from "./provider-factory";
import type { ProviderId } from "../credentials/types";

export interface ResolvedModelEntry {
  provider: ProviderId;
  model: string;
  sdkInstance: LanguageModel;
}

/**
 * Resolve the model chain from config + credential store.
 * Returns [primary, ...fallbacks], skipping any without valid credentials.
 */
export function resolveModelChain(): ResolvedModelEntry[] {
  const store = new CredentialStore();
  const config = new ConfigManager();
  const modelConfig = config.getModelConfig();

  const specs: string[] = [];
  if (modelConfig.primary) specs.push(modelConfig.primary);
  specs.push(...modelConfig.fallbacks);

  // If no config, try to auto-detect from env vars
  if (specs.length === 0) {
    for (const def of Object.values(PROVIDERS)) {
      if (!def.requiresKey) continue;
      const key = store.getKey(def.id);
      if (key) {
        specs.push(`${def.id}/${def.defaultModel}`);
      }
    }
  }

  const chain: ResolvedModelEntry[] = [];

  for (const spec of specs) {
    const parsed = parseModelSpec(spec);
    if (!parsed) continue;

    const def = PROVIDERS[parsed.provider];
    const apiKey = def.requiresKey ? store.getKey(parsed.provider) : null;

    if (def.requiresKey && !apiKey) continue;

    try {
      const sdkInstance = createProvider(parsed.provider, parsed.model, apiKey);
      chain.push({ provider: parsed.provider, model: parsed.model, sdkInstance });
    } catch {
      // Skip invalid provider/model combinations
    }
  }

  return chain;
}
