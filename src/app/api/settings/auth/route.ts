import { NextResponse } from "next/server";
import { z } from "zod";
import { CredentialStore } from "@/lib/credentials/store";
import { PROVIDERS, isValidProviderId } from "@/lib/credentials/providers";
import { createProvider } from "@/lib/ai/provider-factory";
import { generateText } from "ai";

const addKeySchema = z.object({
  provider: z.string(),
  apiKey: z.string().min(1),
});

const testKeySchema = z.object({
  provider: z.string(),
  apiKey: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = addKeySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", details: parsed.error.format() }, { status: 400 });
    }

    const { provider, apiKey } = parsed.data;
    if (!isValidProviderId(provider)) {
      return NextResponse.json({ error: `Unknown provider: ${provider}` }, { status: 400 });
    }

    const store = new CredentialStore();
    store.setKey(provider, apiKey);

    return NextResponse.json({ success: true, provider });
  } catch {
    return NextResponse.json({ error: "Failed to save key" }, { status: 500 });
  }
}

/** PUT: Test a provider key */
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const parsed = testKeySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const { provider, apiKey } = parsed.data;
    if (!isValidProviderId(provider)) {
      return NextResponse.json({ error: `Unknown provider: ${provider}` }, { status: 400 });
    }

    const def = PROVIDERS[provider];
    if (!def.requiresKey) {
      return NextResponse.json({ valid: true, provider, model: def.defaultModel });
    }

    // Use provided key or stored key
    const store = new CredentialStore();
    const keyToTest = apiKey || store.getKey(provider);
    if (!keyToTest) {
      return NextResponse.json({ valid: false, error: "No API key available" }, { status: 400 });
    }

    // Test by making a minimal API call
    const model = createProvider(provider, def.defaultModel, keyToTest);
    await generateText({
      model,
      prompt: "Hi",
      maxOutputTokens: 1,
    });

    return NextResponse.json({ valid: true, provider, model: def.defaultModel });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ valid: false, error: message }, { status: 200 });
  }
}
