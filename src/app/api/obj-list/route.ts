import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

export const dynamic = "force-dynamic";

export async function GET() {
  const objDir = path.join(process.cwd(), "public", "obj");

  try {
    if (!fs.existsSync(objDir)) {
      return NextResponse.json({ files: [] });
    }

    const files = fs.readdirSync(objDir)
      .filter((f) => f.endsWith(".obj"))
      .map((f) => ({
        name: f.replace(".obj", "").replace(/_/g, " "),
        path: `/obj/${f}`,
      }));

    return NextResponse.json({ files });
  } catch {
    return NextResponse.json({ files: [] });
  }
}
