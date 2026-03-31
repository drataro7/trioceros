import { generateObject } from "ai";
import { z } from "zod";
import type { DataPoint } from "@/components/canvas3d/types";
import { resolveModelChain } from "@/lib/ai/model-resolver";
import {
  generateSphere,
  generateBox,
  generateCylinder,
  generateTorus,
  generatePlane,
  type ColorRGB,
} from "./procedural";

const COLOR_MAP: Record<string, ColorRGB> = {
  white: { r: 1, g: 1, b: 1 },
  red: { r: 1, g: 0.2, b: 0.1 },
  blue: { r: 0.2, g: 0.4, b: 1 },
  green: { r: 0.2, g: 0.9, b: 0.3 },
  gold: { r: 1, g: 0.84, b: 0 },
  cyberpunk: { r: 0.9, g: 0.1, b: 0.9 },
  ghost: { r: 0.8, g: 0.9, b: 1 },
};

function hexToRgb(hex: string): ColorRGB {
  // Simple fallback color parsing
  const parsed = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!parsed) return { r: 1, g: 1, b: 1 };
  return {
    r: parseInt(parsed[1], 16) / 255,
    g: parseInt(parsed[2], 16) / 255,
    b: parseInt(parsed[3], 16) / 255,
  };
}

export async function generateShape(
  shapeName: string,
  colorStr: string = "white",
  style: string = "realistic",
  pointCount: number = 20000
): Promise<DataPoint[]> {
  const modelChain = resolveModelChain();
  if (modelChain.length === 0) {
    throw new Error("No AI provider configured for generating shapes.");
  }

  // Use the primary model for structural generation
  const primaryModel = modelChain[0].sdkInstance;

  // The Zod schema matches the procedural generators
  const shapeSchema = z.object({
    parts: z.array(
      z.object({
        primitive: z.enum(["sphere", "cylinder", "cone", "torus", "box", "plane"]),
        position: z.array(z.number()).describe("Center coordinate [x, y, z] typically from -1.0 to 1.0"),
        scale: z.array(z.number()).describe("Scale multiplier [width, height, depth]"),
        colorHex: z.string().describe("RGB hex color, eg #FF0000"),
        pointRatio: z.number().describe("Fraction of total points to allocate to this part (0.0 to 1.0)"),
      })
    ).describe("A list of 3D geometric parts that assemble to form the requested shape."),
  });

  const prompt = `
You are a master 3D voxel architect. Deconstruct the object requested by the user into basic 3D primitives.
User Request: Create a "${shapeName}" with color "${colorStr}" and style "${style}".

CRITICAL INSTRUCTIONS:
1. Break down the "${shapeName}" into AT LEAST 4 to 12 distinct overlapping/connected primitives (sphere, cylinder, cone, torus, box, plane). DO NOT return just a single sphere or box. Be creative!
2. Example "owl": A large sphere for body, a smaller sphere for head, two cones for ears, two small spheres for eyes.
3. Position them relative to each other in a 3D coordinate system where (-1 to 1) is roughly the visible area.
4. Scale them proportionally. A head is smaller than a body (e.g. scale: [0.3, 0.3, 0.3]).
5. Apply appropriate hexadecimal colors (e.g. #FF00FF) to EACH part. Make sure parts have varied shades! If the requested color is "white" or "ghost", make the main body that color, but make the eyes or details a contrasting color (like glowing red or black).
6. Assign a \`pointRatio\` to each component so that they roughly sum to 1.0. Larger parts need a higher ratio (e.g. body: 0.6, head: 0.2, eyes: 0.05 each).
`;

  console.log("[shapeBuilder] Calling generateObject for:", shapeName);
  const { object } = await generateObject({
    model: primaryModel,
    schema: shapeSchema,
    prompt: prompt,
  });
  console.log("[shapeBuilder] Generated", object.parts.length, "parts for:", shapeName);

  const finalPoints: DataPoint[] = [];
  const baseColor = COLOR_MAP[colorStr.toLowerCase()] || hexToRgb(colorStr);

  for (const part of object.parts) {
    const partCount = Math.floor(pointCount * part.pointRatio);
    if (partCount <= 0) continue;

    const rgbColor = part.colorHex ? hexToRgb(part.colorHex) : baseColor;
    const [cx, cy, cz] = part.position;
    const [sx, sy, sz] = part.scale;

    let points: DataPoint[] = [];

    switch (part.primitive) {
      case "sphere":
        points = generateSphere([cx, cy, cz], [sx, sy, sz], rgbColor, partCount, false);
        break;
      case "box":
        points = generateBox([cx, cy, cz], [sx, sy, sz], rgbColor, partCount, false);
        break;
      case "cylinder":
        points = generateCylinder([cx, cy, cz], [sx, sy, sz], rgbColor, partCount, 1.0);
        break;
      case "cone":
        points = generateCylinder([cx, cy, cz], [sx, sy, sz], rgbColor, partCount, 0.0);
        break;
      case "torus":
        points = generateTorus([cx, cy, cz], [sx, sy, sz], rgbColor, partCount, 0.3);
        break;
      case "plane":
        points = generatePlane([cx, cy, cz], [sx, sy, sz], rgbColor, partCount);
        break;
    }

    finalPoints.push(...points);
  }

  return finalPoints;
}
