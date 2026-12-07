import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { EPISODES_OUT_DIR } from "@/lib/localRunner";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const slug = String(body.slug || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!slug) {
    return NextResponse.json({ error: "Thiếu slug tập" }, { status: 400 });
  }
  const target = path.join(EPISODES_OUT_DIR, slug, "exports");
  if (!fs.existsSync(target)) {
    return NextResponse.json({ error: "Chưa có thư mục thành phẩm cho tập này" }, { status: 404 });
  }
  spawn("explorer.exe", [target], { detached: true, stdio: "ignore" }).unref();
  return NextResponse.json({ ok: true, path: target });
}
