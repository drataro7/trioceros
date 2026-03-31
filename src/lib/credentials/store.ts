import fs from "node:fs";
import path from "node:path";
import { encrypt, decrypt, getOrCreateKey, ensureTriocerosDir } from "./crypto";
import { PROVIDERS, PROVIDER_IDS } from "./providers";
import type { ProviderId, CredentialFile, AuthStatus } from "./types";

export class CredentialStore {
  private filePath: string;

  constructor() {
    this.filePath = path.join(ensureTriocerosDir(), "credentials.json");
  }

  /** Get API key for a provider. Resolution order: env var (TRIOCEROS_*) → legacy env → encrypted store */
  getKey(provider: ProviderId): string | null {
    const def = PROVIDERS[provider];
    if (!def.requiresKey) return null;

    // 1. TRIOCEROS_<PROVIDER>_API_KEY
    if (def.envVar && process.env[def.envVar]) {
      return process.env[def.envVar]!;
    }

    // 2. Legacy env var (ANTHROPIC_API_KEY, etc.)
    if (def.legacyEnvVar && process.env[def.legacyEnvVar]) {
      return process.env[def.legacyEnvVar]!;
    }

    // 3. Encrypted store
    return this.readFromStore(provider);
  }

  /** Get the source of a provider's key */
  getKeySource(provider: ProviderId): "env" | "store" | "none" {
    const def = PROVIDERS[provider];
    if (!def.requiresKey) return "none";

    if (def.envVar && process.env[def.envVar]) return "env";
    if (def.legacyEnvVar && process.env[def.legacyEnvVar]) return "env";
    if (this.readFromStore(provider)) return "store";
    return "none";
  }

  /** Store an API key (encrypted) */
  setKey(provider: ProviderId, apiKey: string): void {
    const key = getOrCreateKey();
    const file = this.readFile();
    file.credentials[provider] = encrypt(apiKey, key);
    this.writeFile(file);
  }

  /** Remove a provider's key from the store */
  removeKey(provider: ProviderId): void {
    const file = this.readFile();
    delete file.credentials[provider];
    this.writeFile(file);
  }

  /** Check if at least one provider is configured */
  hasAnyKey(): boolean {
    return PROVIDER_IDS.some((id) => {
      const def = PROVIDERS[id];
      if (!def.requiresKey) return true; // Ollama is always "configured"
      return this.getKey(id) !== null;
    });
  }

  /** Get auth status for all providers */
  listProviders(): AuthStatus[] {
    return PROVIDER_IDS.map((id) => {
      const def = PROVIDERS[id];
      if (!def.requiresKey) {
        return { provider: id, name: def.name, configured: true, source: "none" as const, requiresKey: false };
      }
      const source = this.getKeySource(id);
      return {
        provider: id,
        name: def.name,
        configured: source !== "none",
        source,
        requiresKey: true,
      };
    });
  }

  private readFromStore(provider: ProviderId): string | null {
    try {
      const file = this.readFile();
      const encrypted = file.credentials[provider];
      if (!encrypted) return null;
      const key = getOrCreateKey();
      return decrypt(encrypted, key);
    } catch {
      return null;
    }
  }

  private readFile(): CredentialFile {
    try {
      if (fs.existsSync(this.filePath)) {
        const content = fs.readFileSync(this.filePath, "utf-8");
        return JSON.parse(content) as CredentialFile;
      }
    } catch {
      // Corrupted file, start fresh
    }
    return { version: 1, credentials: {} };
  }

  private writeFile(file: CredentialFile): void {
    ensureTriocerosDir();
    const tmpPath = this.filePath + ".tmp";
    fs.writeFileSync(tmpPath, JSON.stringify(file, null, 2), { mode: 0o600 });
    fs.renameSync(tmpPath, this.filePath);
  }
}
