import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig, saveSupabaseConfig } from "@/lib/localRunner";

export const dynamic = "force-dynamic";

export async function GET() {
  const cfg = getSupabaseConfig();
  return NextResponse.json({
    configured: cfg.configured,
    url: cfg.url,
    hasAnonKey: Boolean(cfg.anonKey),
    hasServiceKey: cfg.hasServiceKey,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const url = String(body.url || "").trim();
  const anonKey = String(body.anonKey || "").trim();
  const serviceRoleKey = String(body.serviceRoleKey || "").trim();

  if (!url.startsWith("https://") || !anonKey) {
    return NextResponse.json({ error: "Cần nhập đúng Supabase URL (https://...) và Anon Key" }, { status: 400 });
  }

  saveSupabaseConfig(url, anonKey, serviceRoleKey);

  // Test immediate live connection
  const sb = createClient(url, serviceRoleKey || anonKey, { auth: { persistSession: false } });
  const { count, error } = await sb.from("episodes").select("*", { count: "exact", head: true });
  if (error) {
    return NextResponse.json({
      ok: true,
      connected: false,
      warning: `Đã lưu .env.local nhưng chưa đọc được bảng episodes: ${error.message}. Hãy chạy supabase/DEPLOY_ALL_ONE_SHOT.sql trong SQL Editor.`,
    });
  }
  return NextResponse.json({ ok: true, connected: true, episodeCount: count ?? 0 });
}
