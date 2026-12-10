import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const execFileAsync = promisify(execFile);
const REPO_ROOT = path.resolve(process.cwd(), "..", "..");
const SECRETS_DIR = path.join(REPO_ROOT, "secrets", "publish");
const CHANNELS_CFG = path.join(SECRETS_DIR, "channels.json");
const YT_CLIENT_SECRET = path.join(SECRETS_DIR, "youtube_client_secret.json");
const PUBLISH_LOG = path.join(REPO_ROOT, "content", "publish_log.json");

type ChannelKey = "bhtl" | "loccao" | "mindbull";
const CHANNEL_KEYS: ChannelKey[] = ["bhtl", "loccao", "mindbull"];

function readChannelsCfg(): Record<string, { fb_page_id?: string; fb_page_token?: string }> {
  try {
    if (fs.existsSync(CHANNELS_CFG)) {
      return JSON.parse(fs.readFileSync(CHANNELS_CFG, "utf8"));
    }
  } catch {
    // ignore malformed
  }
  return {};
}

function getChannelStatuses() {
  const cfg = readChannelsCfg();
  const hasYoutubeClientSecret = fs.existsSync(YT_CLIENT_SECRET);
  const channels: Record<
    ChannelKey,
    { youtubeConnected: boolean; facebookConnected: boolean; fbPageId: string }
  > = {
    bhtl: { youtubeConnected: false, facebookConnected: false, fbPageId: "" },
    loccao: { youtubeConnected: false, facebookConnected: false, fbPageId: "" },
    mindbull: { youtubeConnected: false, facebookConnected: false, fbPageId: "" },
  };
  for (const ch of CHANNEL_KEYS) {
    const ytTok = path.join(SECRETS_DIR, `yt_token_${ch}.json`);
    const c = cfg[ch] || {};
    channels[ch] = {
      youtubeConnected: fs.existsSync(ytTok),
      facebookConnected: Boolean(c.fb_page_id && c.fb_page_token),
      fbPageId: c.fb_page_id || "",
    };
  }
  return { hasYoutubeClientSecret, channels };
}

async function runPython(scriptRel: string, args: string[], timeoutMs = 300000): Promise<string> {
  const scriptPath = path.join(REPO_ROOT, scriptRel);
  const { stdout } = await execFileAsync("python", [scriptPath, ...args], {
    cwd: REPO_ROOT,
    timeout: timeoutMs,
    maxBuffer: 10 * 1024 * 1024,
    env: { ...process.env, PYTHONIOENCODING: "utf-8" },
  });
  return stdout.trim();
}

export async function GET(req: NextRequest) {
  const episodeId = req.nextUrl.searchParams.get("episodeId");
  const status = getChannelStatuses();

  let history: unknown[] = [];
  if (fs.existsSync(PUBLISH_LOG)) {
    try {
      history = JSON.parse(fs.readFileSync(PUBLISH_LOG, "utf8")).slice(0, 30);
    } catch {
      history = [];
    }
  }

  if (episodeId) {
    try {
      const out = await runPython("pipeline/publish_youtube.py", ["--episode", episodeId, "--dry-run"], 20000);
      const parsed = JSON.parse(out);
      return NextResponse.json({
        ...status,
        preview: {
          episodeId: parsed.episode_id,
          channel: parsed.channel,
          mp4: parsed.mp4,
          title: parsed.payload?.snippet?.title || "",
          description: parsed.payload?.snippet?.description || "",
        },
        history,
      });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      return NextResponse.json({ ...status, previewError: msg, history });
    }
  }

  return NextResponse.json({ ...status, history });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || "publish");

    if (action === "save_config") {
      fs.mkdirSync(SECRETS_DIR, { recursive: true });
      if (typeof body.youtubeClientSecret === "string" && body.youtubeClientSecret.trim()) {
        JSON.parse(body.youtubeClientSecret); // validate JSON
        fs.writeFileSync(YT_CLIENT_SECRET, body.youtubeClientSecret.trim(), "utf8");
      }
      if (body.channel && (body.fbPageId !== undefined || body.fbPageToken !== undefined)) {
        const ch = String(body.channel).toLowerCase();
        const cfg = readChannelsCfg();
        cfg[ch] = {
          fb_page_id: String(body.fbPageId ?? cfg[ch]?.fb_page_id ?? "").trim(),
          fb_page_token: String(body.fbPageToken ?? cfg[ch]?.fb_page_token ?? "").trim(),
        };
        fs.writeFileSync(CHANNELS_CFG, JSON.stringify(cfg, null, 2), "utf8");
      }
      return NextResponse.json({ ok: true, ...getChannelStatuses() });
    }

    if (action === "auth_youtube") {
      const ch = String(body.channel || "loccao").toLowerCase();
      const out = await runPython("pipeline/publish_youtube.py", ["--auth", "--channel", ch], 180000);
      const parsed = JSON.parse(out.split("\n").slice(-6).join("\n"));
      return NextResponse.json({ ok: true, auth: parsed, ...getChannelStatuses() });
    }

    // Default: publish / schedule
    const episodeId = String(body.episodeId || "").trim();
    const platforms: string[] = Array.isArray(body.platforms) ? body.platforms : [];
    if (!episodeId || platforms.length === 0) {
      return NextResponse.json({ error: "Cần chọn tập và ít nhất 1 nền tảng (youtube / facebook)" }, { status: 400 });
    }

    const args = ["--episode", episodeId, "--platforms", platforms.join(",")];
    if (body.channel) args.push("--channel", String(body.channel));
    if (body.title) args.push("--title", String(body.title));
    if (body.description) args.push("--description", String(body.description));
    if (body.privacy) args.push("--privacy", String(body.privacy));
    if (body.publishAt) args.push("--publish-at", String(body.publishAt));
    if (body.postComment) args.push("--post-comment");
    if (body.dryRun) args.push("--dry-run");

    const out = await runPython("pipeline/publish_dispatcher.py", args, 600000);
    // Extract last JSON object in stdout (skip progress lines)
    const jsonStart = out.indexOf("{");
    const parsed = jsonStart >= 0 ? JSON.parse(out.slice(jsonStart)) : { ok: false, raw: out };
    return NextResponse.json(parsed);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
