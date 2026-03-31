import fs from "node:fs";
import path from "node:path";
import { ensureTriocerosDir } from "./crypto";
import type { TriocerosConfig } from "./types";

const DEFAULT_CONFIG: TriocerosConfig = {
  ai: {
    model: {
      primary: null,
      fallbacks: [],
    },
  },
};

export class ConfigManager {
  private filePath: string;

  constructor() {
    this.filePath = path.join(ensureTriocerosDir(), "config.json");
  }

  getConfig(): TriocerosConfig {
    try {
      if (fs.existsSync(this.filePath)) {
        const content = fs.readFileSync(this.filePath, "utf-8");
        const parsed = JSON.parse(content);
        return { ...DEFAULT_CONFIG, ...parsed, ai: { ...DEFAULT_CONFIG.ai, ...parsed.ai, model: { ...DEFAULT_CONFIG.ai.model, ...(parsed.ai?.model ?? {}) } } };
      }
    } catch {
      // Corrupted config, return default
    }
    return { ...DEFAULT_CONFIG };
  }

  getModelConfig() {
    return this.getConfig().ai.model;
  }

  setModel(primary: string): void {
    const config = this.getConfig();
    config.ai.model.primary = primary;
    this.writeConfig(config);
  }

  addFallback(modelSpec: string): void {
    const config = this.getConfig();
    if (!config.ai.model.fallbacks.includes(modelSpec)) {
      config.ai.model.fallbacks.push(modelSpec);
      this.writeConfig(config);
    }
  }

  removeFallback(modelSpec: string): void {
    const config = this.getConfig();
    config.ai.model.fallbacks = config.ai.model.fallbacks.filter((f) => f !== modelSpec);
    this.writeConfig(config);
  }

  setFullModelConfig(primary: string | null, fallbacks: string[]): void {
    const config = this.getConfig();
    config.ai.model.primary = primary;
    config.ai.model.fallbacks = fallbacks;
    this.writeConfig(config);
  }

  private writeConfig(config: TriocerosConfig): void {
    ensureTriocerosDir();
    const tmpPath = this.filePath + ".tmp";
    fs.writeFileSync(tmpPath, JSON.stringify(config, null, 2), "utf-8");
    fs.renameSync(tmpPath, this.filePath);
  }
}
