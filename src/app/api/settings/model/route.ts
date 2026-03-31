import { NextResponse } from "next/server";
import { z } from "zod";
import { ConfigManager } from "@/lib/credentials/config";

const modelConfigSchema = z.object({
  primary: z.string().nullable().optional(),
  fallbacks: z.array(z.string()).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = modelConfigSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request", details: parsed.error.format() }, { status: 400 });
    }

    const config = new ConfigManager();
    const { primary, fallbacks } = parsed.data;

    if (primary !== undefined) {
      config.setFullModelConfig(primary ?? null, fallbacks ?? config.getModelConfig().fallbacks);
    } else if (fallbacks !== undefined) {
      config.setFullModelConfig(config.getModelConfig().primary, fallbacks);
    }

    return NextResponse.json({ success: true, model: config.getModelConfig() });
  } catch {
    return NextResponse.json({ error: "Failed to save model config" }, { status: 500 });
  }
}
