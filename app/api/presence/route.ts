import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

const windows = new Map<string, number>();

export async function POST(request: Request) {
  try {
    const { sessionId } = await request.json() as { sessionId?: unknown };
    const id = typeof sessionId === "string" ? sessionId.trim() : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return NextResponse.json({ ok: true });
    const now = Date.now();
    if ((windows.get(id) || 0) > now - 20_000) return NextResponse.json({ ok: true });
    windows.set(id, now);
    const db = createPublicClient();
    if (db) await db.rpc("record_site_presence", { p_session_id: id });
  } catch { /* Presence is intentionally best-effort and never interrupts the visitor. */ }
  return NextResponse.json({ ok: true });
}
