import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { NextRequest, NextResponse } from "next/server";
import { ALL_CHANNEL_IDS, type ChannelId } from "@/lib/types";

export const dynamic = "force-dynamic";

const execFileAsync = promisify(execFile);
const REPO_ROOT = path.resolve(process.cwd(), "..", "..");
const SECRETS_DIR = path.join(REPO_ROOT, "secrets", "publish");
const CHANNELS_CFG = path.join(SECRETS_DIR, "channels.json");
const YT_CLIENT_SECRET = path.join(SECRETS_DIR, "youtube_client_secret.json");
const TIKTOK_APP_CFG = path.join(SECRETS_DIR, "tiktok_app.json");
const PUBLISH_LOG = path.join(REPO_ROOT, "content", "publish_log.json");
type ChannelKey = ChannelId;
const CHANNEL_KEYS: ChannelKey[] = ALL_CHANNEL_IDS;

const SCHEDULE_FILES: Record<ChannelKey, string> = Object.fromEntries(
  CHANNEL_KEYS.map((ch) => [
    ch,
    path.join(
      REPO_ROOT,
      "content",
      ch === "bhtl" ? "schedule_bhtl_14d.json" : `schedule_${ch}.json`
    ),
  ])
) as Record<ChannelKey, string>;

const FB_POSTS_FILES: Record<ChannelKey, string> = Object.fromEntries(
  CHANNEL_KEYS.map((ch) => [
    ch,
    path.join(REPO_ROOT, "content", "fb_posts", ch, "posts_batch_01.json"),
  ])
) as Record<ChannelKey, string>;

interface RawFbPost {
  id: string;
  type?: "photo" | "carousel" | string;
  title?: string;
  topic?: string;
  suggested_slot?: string;
  images?: string[];
  message?: string;
  first_comment?: string | null;
  linked_episode?: string | null;
  status?: string;
  publish_result?: Record<string, unknown> | null;
}

interface RawFbPostsBatch {
  batch_id?: string;
  channel?: string;
  channel_name?: string;
  updated_at?: string;
  posts?: RawFbPost[];
}

function loadFbPostsByChannel() {
  return Object.fromEntries(
    CHANNEL_KEYS.map((ch) => {
      const batch = readJsonSafe<RawFbPostsBatch | null>(FB_POSTS_FILES[ch], null);
      if (!batch || !Array.isArray(batch.posts)) {
        return [ch, null];
      }
      const enrichedPosts = batch.posts.map((post) => {
        const imgs = Array.isArray(post.images) ? post.images : [];
        const imageStatuses = imgs.map((imgRel) => {
          const abs = path.isAbsolute(imgRel) ? imgRel : path.join(REPO_ROOT, imgRel);
          return { path: imgRel, exists: fs.existsSync(abs) };
        });
        return {
          ...post,
          images: imgs,
          imageStatuses,
          allImagesExist: imageStatuses.length > 0 && imageStatuses.every((s) => s.exists),
        };
      });
      return [ch, { ...batch, posts: enrichedPosts }];
    })
  );
}

function readJsonSafe<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
    }
  } catch {
    // ignore malformed
  }
  return fallback;
}

function getChannelStatuses() {
  const cfg = readJsonSafe<Record<string, { fb_page_id?: string; fb_page_token?: string }>>(CHANNELS_CFG, {});
  const ttApp = readJsonSafe<{ client_key?: string; client_secret?: string; redirect_uri?: string }>(
    TIKTOK_APP_CFG,
    {}
  );
  const hasYoutubeClientSecret = fs.existsSync(YT_CLIENT_SECRET);
  const hasTiktokApp = Boolean(ttApp.client_key && ttApp.client_secret);

  const channels = Object.fromEntries(
    CHANNEL_KEYS.map((ch) => [
      ch,
      {
        youtubeConnected: false,
        facebookConnected: false,
        tiktokConnected: false,
        fbPageId: "",
        tiktokName: "",
      },
    ])
  ) as Record<
    ChannelKey,
    {
      youtubeConnected: boolean;
      facebookConnected: boolean;
      tiktokConnected: boolean;
      fbPageId: string;
      tiktokName: string;
    }
  >;

  for (const ch of CHANNEL_KEYS) {
    const ytTok = path.join(SECRETS_DIR, `yt_token_${ch}.json`);
    const ttTokPath = path.join(SECRETS_DIR, `tt_token_${ch}.json`);
    const ttTok = readJsonSafe<{ access_token?: string; display_name?: string; username?: string }>(ttTokPath, {});
    const c = cfg[ch] || {};
    channels[ch] = {
      youtubeConnected: fs.existsSync(ytTok),
      facebookConnected: Boolean(c.fb_page_id && c.fb_page_token),
      tiktokConnected: Boolean(ttTok.access_token),
      fbPageId: c.fb_page_id || "",
      tiktokName: ttTok.display_name || ttTok.username || "",
    };
  }

  return {
    hasYoutubeClientSecret,
    hasTiktokApp,
    tiktokClientKey: ttApp.client_key || "",
    tiktokRedirectUri: ttApp.redirect_uri || "https://example.com/callback",
    channels,
  };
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
  const history = readJsonSafe<unknown[]>(PUBLISH_LOG, []).slice(0, 50);
  const schedules = Object.fromEntries(
    CHANNEL_KEYS.map((ch) => [ch, readJsonSafe<unknown | null>(SCHEDULE_FILES[ch], null)])
  ) as Record<ChannelKey, unknown | null>;
  const schedule = schedules.bhtl;
  const fbPosts = loadFbPostsByChannel();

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
        schedule,
        schedules,
        fbPosts,
      });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      return NextResponse.json({ ...status, previewError: msg, history, schedule, schedules, fbPosts });
    }
  }

  return NextResponse.json({ ...status, history, schedule, schedules, fbPosts });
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
        const cfg = readJsonSafe<Record<string, { fb_page_id?: string; fb_page_token?: string }>>(CHANNELS_CFG, {});
        cfg[ch] = {
          fb_page_id: String(body.fbPageId ?? cfg[ch]?.fb_page_id ?? "").trim(),
          fb_page_token: String(body.fbPageToken ?? cfg[ch]?.fb_page_token ?? "").trim(),
        };
        fs.writeFileSync(CHANNELS_CFG, JSON.stringify(cfg, null, 2), "utf8");
      }
      if (
        body.tiktokClientKey !== undefined ||
        body.tiktokClientSecret !== undefined ||
        body.tiktokRedirectUri !== undefined
      ) {
        const prev = readJsonSafe<{ client_key?: string; client_secret?: string; redirect_uri?: string }>(
          TIKTOK_APP_CFG,
          {}
        );
        const incomingRedir = String(body.tiktokRedirectUri ?? "").trim();
        const safeRedir =
          incomingRedir && incomingRedir.startsWith("https://")
            ? incomingRedir
            : prev.redirect_uri && prev.redirect_uri.startsWith("https://")
              ? prev.redirect_uri
              : "https://example.com/callback";
        const next = {
          client_key: String(body.tiktokClientKey ?? prev.client_key ?? "").trim(),
          client_secret: String(
            body.tiktokClientSecret && String(body.tiktokClientSecret).trim()
              ? body.tiktokClientSecret
              : prev.client_secret ?? ""
          ).trim(),
          redirect_uri: safeRedir,
        };
        fs.writeFileSync(TIKTOK_APP_CFG, JSON.stringify(next, null, 2), "utf8");
      }
      return NextResponse.json({ ok: true, ...getChannelStatuses() });
    }

    if (action === "auth_youtube") {
      const ch = String(body.channel || "loccao").toLowerCase();
      const out = await runPython("pipeline/publish_youtube.py", ["--auth", "--channel", ch], 180000);
      const parsed = JSON.parse(out.split("\n").slice(-6).join("\n"));
      return NextResponse.json({ ok: true, auth: parsed, ...getChannelStatuses() });
    }

    if (action === "auth_tiktok") {
      const ch = String(body.channel || "bhtl").toLowerCase();
      const out = await runPython("pipeline/publish_tiktok.py", ["--auth-url", "--channel", ch], 30000);
      const jsonStart = out.indexOf("{");
      const parsed = jsonStart >= 0 ? JSON.parse(out.slice(jsonStart)) : { ok: true };
      return NextResponse.json({ ok: true, auth: parsed, ...getChannelStatuses() });
    }

    if (action === "exchange_tiktok") {
      const ch = String(body.channel || "bhtl").toLowerCase();
      const callbackUrl = String(body.callbackUrl || "").trim();
      if (!callbackUrl) {
        return NextResponse.json({ ok: false, error: "Vui lòng dán URL sau khi TikTok chuyển hướng." }, { status: 400 });
      }
      const out = await runPython("pipeline/publish_tiktok.py", ["--exchange-url", callbackUrl, "--channel", ch], 60000);
      const jsonStart = out.indexOf("{");
      const parsed = jsonStart >= 0 ? JSON.parse(out.slice(jsonStart)) : { ok: true };
      return NextResponse.json({ ok: true, auth: parsed, ...getChannelStatuses() });
    }

    if (action === "publish_fb_post") {
      const ch = String(body.channel || "bhtl").trim().toLowerCase();
      const postId = String(body.postId || "").trim();
      const images: string[] = Array.isArray(body.images)
        ? body.images.map((x: unknown) => String(x).trim()).filter(Boolean)
        : [];

      if (!postId && images.length === 0) {
        return NextResponse.json(
          { ok: false, error: "Cần truyền postId hoặc danh sách images để đăng bài Facebook." },
          { status: 400 }
        );
      }

      const args = ["--channel", ch];
      if (postId) args.push("--post-id", postId);
      if (images.length > 0) args.push("--images", images.join(","));
      if (typeof body.message === "string" && body.message.trim()) {
        args.push("--message", body.message);
      }
      if (typeof body.publishAt === "string" && body.publishAt.trim()) {
        args.push("--publish-at", body.publishAt.trim());
      }
      if (typeof body.firstComment === "string" && body.firstComment.trim()) {
        args.push("--first-comment", body.firstComment.trim());
      }
      if (body.dryRun) {
        args.push("--dry-run");
      }

      try {
        const out = await runPython("pipeline/publish_facebook_post.py", args, 180000);
        const jsonStart = out.indexOf("{");
        const parsed = jsonStart >= 0 ? JSON.parse(out.slice(jsonStart)) : { ok: false, raw: out };
        return NextResponse.json({ ...parsed, fbPosts: loadFbPostsByChannel() });
      } catch (err: unknown) {
        const execErr = err as { stdout?: string; stderr?: string; message?: string };
        const stdoutText = typeof execErr?.stdout === "string" ? execErr.stdout.trim() : "";
        const jsonStart = stdoutText.indexOf("{");
        if (jsonStart >= 0) {
          try {
            const parsedErr = JSON.parse(stdoutText.slice(jsonStart));
            return NextResponse.json(parsedErr, { status: 400 });
          } catch {
            // fall through
          }
        }
        const msg = execErr?.stderr?.trim() || execErr?.message || String(err);
        return NextResponse.json({ ok: false, error: msg }, { status: 500 });
      }
    }

    if (action === "run_schedule") {
      const ch = String(body.channel || "bhtl").toLowerCase();
      const platforms = String(body.platforms || "youtube,facebook").trim();
      const scriptPath = path.join(REPO_ROOT, "pipeline", "run_schedule_bhtl.py");
      const child = spawn("python", [scriptPath, "--channel", ch, "--platforms", platforms], {
        cwd: REPO_ROOT,
        detached: true,
        stdio: "ignore",
        env: { ...process.env, PYTHONIOENCODING: "utf-8" },
      });
      child.unref();
      return NextResponse.json({
        ok: true,
        started: true,
        message: `Đã khởi chạy hàng đợi lịch đăng kênh ${ch} (${platforms}) chạy nền. Bấm Làm mới sau 30–60 giây để xem tiến độ.`,
      });
    }

    // Default: publish / schedule single episode
    const episodeId = String(body.episodeId || "").trim();
    const platforms: string[] = Array.isArray(body.platforms) ? body.platforms : [];
    if (!episodeId || platforms.length === 0) {
      return NextResponse.json(
        { error: "Cần chọn tập và ít nhất 1 nền tảng (youtube / facebook / tiktok)" },
        { status: 400 }
      );
    }

    const args = ["--episode", episodeId, "--platforms", platforms.join(",")];
    if (body.channel) args.push("--channel", String(body.channel));
    if (body.title) args.push("--title", String(body.title));
    if (body.description) args.push("--description", String(body.description));
    if (body.privacy) args.push("--privacy", String(body.privacy));
    if (body.publishAt) args.push("--publish-at", String(body.publishAt));
    if (body.postComment) args.push("--post-comment");
    if (body.tiktokMode) args.push("--tiktok-mode", String(body.tiktokMode));
    if (body.dryRun) args.push("--dry-run");

    const out = await runPython("pipeline/publish_dispatcher.py", args, 600000);
    const jsonStart = out.indexOf("{");
    const parsed = jsonStart >= 0 ? JSON.parse(out.slice(jsonStart)) : { ok: false, raw: out };
    return NextResponse.json(parsed);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
