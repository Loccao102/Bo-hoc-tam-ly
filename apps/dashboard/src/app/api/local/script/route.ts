import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { REPO_ROOT } from "@/lib/localRunner";

export const dynamic = "force-dynamic";

function resolveSafeScript(relPath: string): string | null {
  const full = path.resolve(REPO_ROOT, relPath);
  const allowedRoot = path.resolve(REPO_ROOT, "content", "episodes");
  if (!full.startsWith(allowedRoot) || !full.endsWith(".md")) return null;
  return full;
}

export async function GET(req: NextRequest) {
  const rel = req.nextUrl.searchParams.get("path") || "";
  const full = resolveSafeScript(rel);
  if (!full || !fs.existsSync(full)) {
    return NextResponse.json({ error: "Không tìm thấy file kịch bản" }, { status: 404 });
  }
  return NextResponse.json({ path: rel, content: fs.readFileSync(full, "utf-8") });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const rel = String(body.path || "");
  const content = String(body.content || "");
  const full = resolveSafeScript(rel);
  if (!full) {
    return NextResponse.json({ error: "Đường dẫn kịch bản không hợp lệ" }, { status: 400 });
  }
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf-8");
  return NextResponse.json({ ok: true, path: rel });
}
