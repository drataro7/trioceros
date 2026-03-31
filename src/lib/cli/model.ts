import { ConfigManager } from "../credentials/config";
import { CredentialStore } from "../credentials/store";
import { PROVIDERS, PROVIDER_IDS, getAllModels, parseModelSpec } from "../credentials/providers";
import { color, log, success, error, header, table, prompt } from "./ui";

export async function modelSet(spec?: string) {
  if (!spec) {
    spec = await prompt("Model spec (e.g. anthropic/claude-sonnet-4-20250514):");
  }

  const parsed = parseModelSpec(spec);
  if (!parsed) {
    error(`Invalid model spec: ${spec}. Format: provider/model-name`);
    return;
  }

  const config = new ConfigManager();
  config.setModel(spec);
  success(`Primary model set to ${color.cyan(spec)}`);
}

export async function modelStatus() {
  const config = new ConfigManager();
  const store = new CredentialStore();
  const modelConfig = config.getModelConfig();

  header("Trioceros-Viz Model Configuration");

  const rows: string[][] = [];

  if (modelConfig.primary) {
    const parsed = parseModelSpec(modelConfig.primary);
    const authStatus = parsed ? (store.getKey(parsed.provider) ? color.green("✅ authenticated") : color.yellow("⚠️ no key")) : "";
    rows.push([color.bold("Primary:"), color.cyan(modelConfig.primary), authStatus]);
  } else {
    rows.push([color.bold("Primary:"), color.dim("auto-detect"), ""]);
  }

  modelConfig.fallbacks.forEach((fb, i) => {
    const parsed = parseModelSpec(fb);
    const authStatus = parsed ? (store.getKey(parsed.provider) ? color.green("✅ authenticated") : color.yellow("⚠️ no key")) : "";
    rows.push([color.bold(`Fallback ${i + 1}:`), color.cyan(fb), authStatus]);
  });

  table(rows);

  log(`\n  ${color.dim("Credentials:")} ~/.trioceros/credentials.json (encrypted)`);
  log(`  ${color.dim("Config:")}      ~/.trioceros/config.json`);
}

export async function modelList() {
  header("Available Models");

  const store = new CredentialStore();
  const allModels = getAllModels();

  for (const providerId of PROVIDER_IDS) {
    const def = PROVIDERS[providerId];
    const hasKey = !def.requiresKey || store.getKey(providerId) !== null;
    const status = hasKey ? color.green("✅") : color.dim("🔒");

    log(`\n  ${color.bold(def.name)} ${status}`);
    const models = allModels.filter((m) => m.provider === providerId);
    for (const m of models) {
      log(`    ${color.cyan(`${m.provider}/${m.model}`)}  ${color.dim(m.displayName)}`);
    }
  }
}

export async function modelFallbackAdd(spec?: string) {
  if (!spec) {
    spec = await prompt("Fallback model spec:");
  }

  const parsed = parseModelSpec(spec);
  if (!parsed) {
    error(`Invalid model spec: ${spec}`);
    return;
  }

  const config = new ConfigManager();
  config.addFallback(spec);
  success(`Fallback added: ${color.cyan(spec)}`);
}

export async function modelFallbackRemove(spec?: string) {
  if (!spec) {
    spec = await prompt("Fallback model spec to remove:");
  }

  const config = new ConfigManager();
  config.removeFallback(spec);
  success(`Fallback removed: ${color.cyan(spec)}`);
}
