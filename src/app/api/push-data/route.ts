import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

// File-based cache for MVP (survives HMR/worker restarts)
const dataFilePath = path.join(process.cwd(), '.trioceros_push_data.json');

const MAX_PAYLOAD_SIZE = 10_000; // Maximum number of data points

function validateAuth(req: Request): boolean {
  const secret = process.env.PUSH_DATA_SECRET;
  if (!secret) return true; // No secret configured = local dev mode
  const authHeader = req.headers.get('Authorization');
  return authHeader === `Bearer ${secret}`;
}

export async function POST(req: Request) {
  if (!validateAuth(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const payload = await req.json();

    if (!Array.isArray(payload) || payload.length === 0) {
      return NextResponse.json(
        { error: 'Invalid payload format. Expected a non-empty array of objects.' },
        { status: 400 },
      );
    }

    if (payload.length > MAX_PAYLOAD_SIZE) {
      return NextResponse.json(
        { error: `Payload too large. Maximum ${MAX_PAYLOAD_SIZE} data points allowed.` },
        { status: 413 },
      );
    }

    const store = {
      data: payload,
      updatedAt: Date.now(),
    };
    fs.writeFileSync(dataFilePath, JSON.stringify(store), 'utf-8');

    return NextResponse.json({
      success: true,
      count: payload.length,
      message: 'Data successfully pushed to Trioceros-Viz!',
    });
  } catch {
    return NextResponse.json({ error: 'Failed to parse JSON.' }, { status: 500 });
  }
}

export async function GET() {
  const headers = {
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  };

  try {
    if (fs.existsSync(dataFilePath)) {
      const content = fs.readFileSync(dataFilePath, 'utf-8');
      const store = JSON.parse(content);
      return NextResponse.json(store, { headers });
    }
  } catch {
    // Read error: return initial state
  }

  return NextResponse.json({ data: null, updatedAt: 0 }, { headers });
}
