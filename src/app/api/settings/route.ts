import { NextResponse } from "next/server";
import { CredentialStore } from "@/lib/credentials/store";
import { ConfigManager } from "@/lib/credentials/config";
import { getAllModels } from "@/lib/credentials/providers";
import type { SettingsResponse } from "@/lib/credentials/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = new CredentialStore();
  const config = new ConfigManager();
  const modelConfig = config.getModelConfig();

  const response: SettingsResponse = {
    configured: store.hasAnyKey(),
    providers: store.listProviders(),
    model: {
      primary: modelConfig.primary,
      fallbacks: modelConfig.fallbacks,
    },
    availableModels: getAllModels(),
  };

  return NextResponse.json(response);
}
