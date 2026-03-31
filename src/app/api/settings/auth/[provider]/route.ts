import { NextResponse } from "next/server";
import { CredentialStore } from "@/lib/credentials/store";
import { isValidProviderId } from "@/lib/credentials/providers";

export async function DELETE(_req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;

  if (!isValidProviderId(provider)) {
    return NextResponse.json({ error: `Unknown provider: ${provider}` }, { status: 400 });
  }

  try {
    const store = new CredentialStore();
    store.removeKey(provider);
    return NextResponse.json({ success: true, provider });
  } catch {
    return NextResponse.json({ error: "Failed to remove key" }, { status: 500 });
  }
}
