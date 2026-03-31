import { streamText, tool, convertToModelMessages, stepCountIs } from "ai";
import type { UIMessage } from "ai";
import { z } from "zod";
import { resolveModelChain } from "@/lib/ai/model-resolver";
import { generateShape } from "@/lib/generators/shapeBuilder";

export const maxDuration = 120;

const tools = {
  setMode: tool({
    description: "Set the current visualization mode of the 3D data engine UI.",
    inputSchema: z.object({
      mode: z.enum(["scatter", "trioceros_mascot", "graxity_system", "globe", "topology"]),
    }),
    execute: async ({ mode }) => ({ success: true, mode }),
  }),
  changeTheme: tool({
    description: "Set the color theme of the 3D topology visualization based on chat context.",
    inputSchema: z.object({
      theme: z.enum(["cyberpunk", "matrix", "gold", "ghost"]),
    }),
    execute: async ({ theme }) => ({ success: true, theme }),
  }),
  setParticleCount: tool({
    description: "Set the total particle count for the 3D data visualization to control density. Valid values are between 10000 and 1000000.",
    inputSchema: z.object({
      count: z.number().min(10000).max(1000000),
    }),
    execute: async ({ count }) => ({ success: true, count }),
  }),
  generateCustomShape: tool({
    description: "Generate a custom 3D particle visualization based on user description. Returns an array of 3D data points. Use this when the user asks to 'create a [shape]' or 'make a [thing]'.",
    inputSchema: z.object({
      shapeName: z.string().describe("Description of the shape to generate (e.g. 'owl', 'pyramid', 'spiral tower')"),
      colorStr: z.string().optional().describe("Primary color theme (e.g. 'white', 'red', 'rainbow')"),
      style: z.enum(["realistic", "geometric", "cyberpunk", "minimal"]).optional(),
      pointCount: z.number().min(1000).max(100000).optional().default(15000),
    }),
    execute: async ({ shapeName, colorStr, style, pointCount }) => {
      try {
        const data = await generateShape(shapeName, colorStr, style, pointCount);
        return { success: true, shapeName, data };
      } catch (error: any) {
        console.error("Custom Shape Generation Error:", error);
        return { success: false, error: error.message || String(error) };
      }
    },
  }),
};

const systemPrompt = `You are an assistant AI for Trioceros-Viz, an ultra-next-gen data visualization engine!
Reply in a bright, upbeat tone with emojis. Call tools to control the 3D engine based on user instructions.
- "Show mascot" -> setMode: 'trioceros_mascot'
- "Show solar system" -> setMode: 'graxity_system'
- "Make it cyberpunk" -> changeTheme: 'cyberpunk'
- "Set particles to 1 million" -> setParticleCount: 1000000
- "Create an owl/pyramid/tower" -> generateCustomShape
When you change modes or themes, let the user know in an excited, upbeat way!
Respond in the same language as the user's message.`;

const RETRYABLE_STATUS = new Set([429, 503]);
const TIMEOUT_MS = 30_000;

export async function POST(req: Request) {
  const { messages } = (await req.json()) as { messages: UIMessage[] };

  const modelChain = resolveModelChain();

  if (modelChain.length === 0) {
    return new Response(
      JSON.stringify({
        error: "No AI provider configured. Open Settings to add an API key, or run: npx trioceros auth setup",
      }),
      { status: 401, headers: { "Content-Type": "application/json" } },
    );
  }

  const modelMessages = await convertToModelMessages(messages, { tools });

  // Fallback loop: try each model in the chain
  for (let i = 0; i < modelChain.length; i++) {
    const entry = modelChain[i];
    const isLast = i === modelChain.length - 1;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

      const result = streamText({
        model: entry.sdkInstance,
        messages: modelMessages,
        system: systemPrompt,
        tools,
        stopWhen: stepCountIs(3),
        abortSignal: controller.signal,
      });

      clearTimeout(timeout);

      return result.toUIMessageStreamResponse({
        headers: { "X-Trioceros-Model": `${entry.provider}/${entry.model}` },
      });
    } catch (err: unknown) {
      if (isLast) throw err;

      // Check if retryable
      const status = (err as { status?: number }).status;
      const isTimeout = err instanceof DOMException && err.name === "AbortError";
      const isRetryable = (status !== undefined && RETRYABLE_STATUS.has(status)) || isTimeout;

      if (!isRetryable) throw err;
      // Continue to next model in chain
    }
  }

  // Should not reach here, but just in case
  return new Response(JSON.stringify({ error: "All models failed" }), {
    status: 502,
    headers: { "Content-Type": "application/json" },
  });
}
