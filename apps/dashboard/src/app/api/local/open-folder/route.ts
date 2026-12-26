import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { findEpisodeDir } from "@/lib/localRunner";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const slug = String(body.slug || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!slug) {
    return NextResponse.json({ error: "Thiếu slug tập" }, { status: 400 });
  }
  const epDir = findEpisodeDir(slug);
  if (!epDir) {
    return NextResponse.json({ error: "Không tìm thấy thư mục tập" }, { status: 404 });
  }
  const expDir = path.join(epDir, "exports");
  const outDir = path.join(epDir, "outputs");
  const target = fs.existsSync(expDir) ? expDir : fs.existsSync(outDir) ? outDir : "";
  if (!target) {
    return NextResponse.json({ error: "Chưa có thư mục thành phẩm cho tập này" }, { status: 404 });
  }
  spawn("explorer.exe", [target], { detached: true, stdio: "ignore" }).unref();
  return NextResponse.json({ ok: true, path: target });
}
