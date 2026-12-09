import { NextRequest, NextResponse } from "next/server";
import { cancelLocalJob, dismissLocalJob, enqueueLocalRender } from "@/lib/localRunner";
import type { JobType } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const episodeIds: string[] = Array.isArray(body.episodeIds)
    ? body.episodeIds
    : body.episodeId
      ? [String(body.episodeId)]
      : [];
  const mode = (body.mode || "full_pipeline") as JobType;
  const concurrency = Math.max(1, Math.min(16, Number(body.concurrency || 8)));

  if (episodeIds.length === 0) {
    return NextResponse.json({ error: "Chưa chọn tập nào để render" }, { status: 400 });
  }
  const result = await enqueueLocalRender(episodeIds, mode, concurrency);
  return NextResponse.json(result);
}

export async function DELETE(req: NextRequest) {
  const jobId = req.nextUrl.searchParams.get("jobId") || "";
  const dismiss = req.nextUrl.searchParams.get("dismiss") === "1";
  if (!jobId) {
    return NextResponse.json({ error: "Thiếu jobId" }, { status: 400 });
  }
  const ok = dismiss ? dismissLocalJob(jobId) : await cancelLocalJob(jobId);
  return NextResponse.json({ ok });
}
