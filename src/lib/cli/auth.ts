import { CredentialStore } from "../credentials/store";
import { PROVIDERS, PROVIDER_IDS, isValidProviderId } from "../credentials/providers";
import { createProvider } from "../ai/provider-factory";
import { color, log, success, error, warn, header, table, prompt, promptSecret, select } from "./ui";
import type { ProviderId } from "../credentials/types";

export async function authSetup() {
  header("Trioceros-Viz Setup");
  log("Set up your AI provider to get started.\n");

  const providerId = await select("Choose your AI provider:", [
    { label: "Anthropic (Claude)  — Recommended", value: "anthropic" },
    { label: "OpenAI (GPT)", value: "openai" },
    { label: "Google (Gemini)     — Free tier available", value: "google" },
    { label: "OpenRouter          — Multi-model gateway", value: "openrouter" },
  ]);

  if (!isValidProviderId(providerId)) {
    error("Invalid provider.");
    return;
  }

  await authAdd(providerId);
}

export async function authAdd(providerId?: string) {
  if (!providerId) {
    providerId = await prompt("Provider name (anthropic/openai/google/openrouter):");
  }

  if (!isValidProviderId(providerId)) {
    error(`Unknown provider: ${providerId}`);
    log(`Available: ${PROVIDER_IDS.filter((id) => PROVIDERS[id].requiresKey).join(", ")}`);
    return;
  }

  const def = PROVIDERS[providerId];
  if (!def.requiresKey) {
    success(`${def.name} does not require an API key.`);
    return;
  }

  const apiKey = await promptSecret(`Enter your ${def.name} API key:`);
  if (!apiKey) {
    warn("No key entered. Aborting.");
    return;
  }

  const store = new CredentialStore();
  store.setKey(providerId, apiKey);
  success(`${def.name} API key saved to credential store.`);

  log("\nTesting key...");
  await authTestOne(providerId as ProviderId, apiKey);
}

export async function authTest(providerId?: string) {
  if (providerId) {
    if (!isValidProviderId(providerId)) {
      error(`Unknown provider: ${providerId}`);
      return;
    }
    await authTestOne(providerId);
    return;
  }

  header("Testing All Providers");
  const store = new CredentialStore();
  for (const id of PROVIDER_IDS) {
    const def = PROVIDERS[id];
    if (!def.requiresKey) {
      log(`  ${color.cyan(def.name.padEnd(12))} ${color.dim("no key required")}`);
      continue;
    }
    const key = store.getKey(id);
    if (!key) {
      log(`  ${color.cyan(def.name.padEnd(12))} ${color.dim("not configured")}`);
      continue;
    }
    await authTestOne(id, key);
  }
}

async function authTestOne(providerId: ProviderId, apiKey?: string) {
  const def = PROVIDERS[providerId];
  const store = new CredentialStore();
  const key = apiKey || store.getKey(providerId);

  if (!key && def.requiresKey) {
    error(`${def.name}: No API key found.`);
    return;
  }

  try {
    const { generateText } = await import("ai");
    const model = createProvider(providerId, def.defaultModel, key);
    await generateText({ model, prompt: "Hi", maxOutputTokens: 1 });
    success(`${def.name}: ${color.green("Valid")} (model: ${def.defaultModel})`);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    error(`${def.name}: ${msg}`);
  }
}

export async function authList() {
  header("Configured Providers");
  const store = new CredentialStore();
  const statuses = store.listProviders();

  const rows = statuses.map((s) => [
    color.cyan(s.name.padEnd(14)),
    s.configured ? color.green("✅ configured") : color.dim("not configured"),
    s.source !== "none" ? color.dim(`(${s.source})`) : "",
  ]);
  table(rows);
}

export async function authRemove(providerId?: string) {
  if (!providerId) {
    providerId = await prompt("Provider to remove:");
  }

  if (!isValidProviderId(providerId)) {
    error(`Unknown provider: ${providerId}`);
    return;
  }

  const store = new CredentialStore();
  store.removeKey(providerId);
  success(`${PROVIDERS[providerId].name} key removed from credential store.`);
}

export async function authReset() {
  const answer = await prompt("Remove all stored credentials? (y/N):");
  if (answer.toLowerCase() !== "y") {
    log("Aborted.");
    return;
  }

  const store = new CredentialStore();
  for (const id of PROVIDER_IDS) {
    store.removeKey(id);
  }
  success("All credentials removed.");
}
