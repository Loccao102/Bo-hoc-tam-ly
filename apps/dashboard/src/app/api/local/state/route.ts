import { NextResponse } from "next/server";
import { getEnrichedEpisodes, getLocalJobs, getSupabaseConfig } from "@/lib/localRunner";

export const dynamic = "force-dynamic";

export async function GET() {
  const { episodes, source, supabaseError } = await getEnrichedEpisodes();
  const sbCfg = getSupabaseConfig();
  return NextResponse.json({
    episodes,
    jobs: getLocalJobs(),
    source,
    supabase: {
      configured: sbCfg.configured,
      url: sbCfg.url ? sbCfg.url.replace(/^(https:\/\/[^.]+).*/, "$1.supabase.co") : "",
      hasServiceKey: sbCfg.hasServiceKey,
      error: supabaseError || null,
    },
  });
}
