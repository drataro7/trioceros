export type ProviderId = "anthropic" | "openai" | "google" | "openrouter" | "ollama";

export interface ModelSpec {
  provider: ProviderId;
  model: string;
  displayName: string;
}

export interface ProviderDefinition {
  id: ProviderId;
  name: string;
  requiresKey: boolean;
  keyPrefix: string;
  keyPattern: RegExp;
  envVar: string;
  legacyEnvVar: string;
  models: ModelSpec[];
  defaultModel: string;
}

export interface EncryptedPayload {
  iv: string;
  tag: string;
  ciphertext: string;
}

export interface CredentialFile {
  version: 1;
  credentials: Partial<Record<ProviderId, EncryptedPayload>>;
}

export interface TriocerosConfig {
  ai: {
    model: {
      primary: string | null;
      fallbacks: string[];
    };
    providers?: Record<string, {
      baseUrl: string;
      api: "openai-compatible" | "ollama";
      models: Array<{ id: string; name: string }>;
    }>;
  };
}

export interface AuthStatus {
  provider: ProviderId;
  name: string;
  configured: boolean;
  source: "env" | "store" | "none";
  requiresKey: boolean;
}

export interface SettingsResponse {
  configured: boolean;
  providers: AuthStatus[];
  model: {
    primary: string | null;
    fallbacks: string[];
  };
  availableModels: ModelSpec[];
}

export interface ResolvedModel {
  provider: ProviderId;
  model: string;
  apiKey: string | null;
}
