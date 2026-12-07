import { NextRequest, NextResponse } from "next/server";
import { updateEpisodeStatusSynced } from "@/lib/localRunner";
import type { EpisodeStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const episodeId = String(body.episodeId || "").trim();
  const status = String(body.status || "").trim() as EpisodeStatus;
  if (!episodeId || !status) {
    return NextResponse.json({ error: "Thiếu episodeId hoặc status" }, { status: 400 });
  }
  const res = await updateEpisodeStatusSynced(episodeId, status);
  return NextResponse.json({ ok: true, ...res });
}
