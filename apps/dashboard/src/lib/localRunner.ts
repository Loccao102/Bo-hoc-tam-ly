import { ChildProcess, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { ALL_CHANNEL_IDS, type ChannelId, type Episode, type EpisodeStatus, type JobType } from "./types";

export const REPO_ROOT = path.resolve(process.cwd(), "..", "..");
export const CONTENT_EPISODES_DIR = path.join(REPO_ROOT, "content", "episodes");
export const EPISODES_OUT_DIR = path.join(REPO_ROOT, "ep");
export const BACKLOG_ROOT_PATH = path.join(REPO_ROOT, "content", "backlog.json");
export const BACKLOG_DASH_PATH = path.join(process.cwd(), "src", "data", "backlog.json");
export const DRIVE_LINKS_PATH = path.join(REPO_ROOT, "content", "drive_links.json");
export const ENV_LOCAL_PATH = path.join(process.cwd(), ".env.local");

const DEFAULT_PYTHON =
  process.env.STUDIO_PYTHON_EXE ||
  "C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\loc-podcast-shorts\\.venv\\Scripts\\python.exe";

export interface LocalJob {
  id: string;
  episodeId: string;
  channelId: ChannelId;
  title: string;
  slug: string;
  scriptPath: string;
  mode: JobType;
  concurrency: number;
  status: "queued" | "running" | "done" | "failed" | "cancelled";
  stage: string;
  progressPct: number;
  startedAt: string | null;
  finishedAt: string | null;
  logs: string[];
  error?: string;
  supabaseJobId?: string | null;
}

export interface LocalEpisodeEnriched extends Episode {
  localScriptPath: string | null;
  localSlug: string | null;
  hasRenderedMp4: boolean;
  renderedFiles: string[];
  qaPassed: boolean | null;
  exportsDir: string | null;
}

interface RunnerGlobal {
  jobs: LocalJob[];
  activeChild: ChildProcess | null;
  activeJobId: string | null;
  isLoopRunning: boolean;
}

const g = globalThis as unknown as { __mediaFactoryRunner?: RunnerGlobal };
if (!g.__mediaFactoryRunner) {
  g.__mediaFactoryRunner = {
    jobs: [],
    activeChild: null,
    activeJobId: null,
    isLoopRunning: false,
  };
}
const state = g.__mediaFactoryRunner;

function parseEnvFile(filePath: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!fs.existsSync(filePath)) return out;
  const raw = fs.readFileSync(filePath, "utf-8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    out[key] = val;
  }
  return out;
}

function validVal(...vals: (string | undefined)[]): string {
  for (const v of vals) {
    if (v && !v.includes("YOUR_")) return v;
  }
  return "";
}

export function getSupabaseConfig() {
  const envDash = parseEnvFile(ENV_LOCAL_PATH);
  const envRoot = parseEnvFile(path.join(REPO_ROOT, ".env"));
  const url = validVal(
    envDash.NEXT_PUBLIC_SUPABASE_URL,
    envDash.SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_URL,
    envRoot.SUPABASE_URL
  );
  const serviceKey = validVal(
    envDash.SUPABASE_SERVICE_ROLE_KEY,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    envRoot.SUPABASE_SERVICE_ROLE_KEY
  );
  const anonKey = validVal(
    envDash.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    envRoot.SUPABASE_ANON_KEY,
    envRoot.SUPABASE_PUBLISHABLE_KEY
  );
  const key = serviceKey || anonKey;
  const configured = Boolean(url && key);
  return { url, key, anonKey, hasServiceKey: Boolean(serviceKey), configured };
}

export function getServerSupabase(): SupabaseClient | null {
  const cfg = getSupabaseConfig();
  if (!cfg.configured) return null;
  return createClient(cfg.url, cfg.key, { auth: { persistSession: false } });
}

export function saveSupabaseConfig(url: string, anonKey: string, serviceRoleKey?: string) {
  const lines = [
    `NEXT_PUBLIC_SUPABASE_URL=${url.trim()}`,
    `NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKey.trim()}`,
  ];
  if (serviceRoleKey && serviceRoleKey.trim()) {
    lines.push(`SUPABASE_SERVICE_ROLE_KEY=${serviceRoleKey.trim()}`);
  }
  fs.writeFileSync(ENV_LOCAL_PATH, lines.join("\n") + "\n", "utf-8");
}

function parseFrontmatterQuick(mdPath: string): Record<string, string> {
  const text = fs.readFileSync(mdPath, "utf-8");
  const meta: Record<string, string> = {};
  if (!text.startsWith("---")) return meta;
  const parts = text.split("---");
  if (parts.length < 3) return meta;
  for (const line of parts[1].split(/\r?\n/)) {
    if (line.includes(":") && !line.startsWith(" ")) {
      const idx = line.indexOf(":");
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      meta[k] = v;
    }
  }
  return meta;
}

export function scanLocalScripts(): Record<string, { scriptPath: string; slug: string }> {
  const map: Record<string, { scriptPath: string; slug: string }> = {};
  if (fs.existsSync(CONTENT_EPISODES_DIR)) {
    for (const ch of ALL_CHANNEL_IDS) {
      const dir = path.join(CONTENT_EPISODES_DIR, ch);
      if (!fs.existsSync(dir)) continue;
      for (const fname of fs.readdirSync(dir)) {
        if (!fname.endsWith(".md")) continue;
        const full = path.join(dir, fname);
        const fm = parseFrontmatterQuick(full);
        const id = (fm.id || "").trim();
        const slug = (fm.slug || fname.replace(/\.md$/, "")).trim();
        if (id) {
          map[id.toUpperCase()] = {
            scriptPath: path.relative(REPO_ROOT, full).replace(/\\/g, "/"),
            slug,
          };
        }
      }
    }
  }
  // Also discover Sleep & ToonEngine JSON episodes under ep/<ch>/(long|short)/<slug>/
  if (fs.existsSync(EPISODES_OUT_DIR)) {
    for (const chEntry of fs.readdirSync(EPISODES_OUT_DIR, { withFileTypes: true })) {
      if (!chEntry.isDirectory()) continue;
      for (const fmt of ["long", "short"]) {
        const fmtDir = path.join(EPISODES_OUT_DIR, chEntry.name, fmt);
        if (!fs.existsSync(fmtDir)) continue;
        for (const epEntry of fs.readdirSync(fmtDir, { withFileTypes: true })) {
          if (!epEntry.isDirectory()) continue;
          const epPath = path.join(fmtDir, epEntry.name);
          const candJson = ["toon_full.json", "toon.json", "episode.json"]
            .map((fn) => path.join(epPath, fn))
            .find((p) => fs.existsSync(p));
          if (!candJson) continue;
          try {
            const meta = JSON.parse(fs.readFileSync(candJson, "utf-8"));
            const id = String(meta.episodeId || meta.id || "").trim().toUpperCase();
            if (id && !map[id]) {
              map[id] = {
                scriptPath: path.relative(REPO_ROOT, candJson).replace(/\\/g, "/"),
                slug: epEntry.name,
              };
            }
          } catch {
            // skip malformed json
          }
        }
      }
    }
  }
  return map;
}

export function findEpisodeDir(slug: string): string | null {
  if (!fs.existsSync(EPISODES_OUT_DIR)) return null;
  // Legacy flat layout: ep/<slug>
  const legacy = path.join(EPISODES_OUT_DIR, slug);
  if (fs.existsSync(legacy)) return legacy;
  for (const chEntry of fs.readdirSync(EPISODES_OUT_DIR, { withFileTypes: true })) {
    if (!chEntry.isDirectory()) continue;
    for (const fmt of ["short", "long"]) {
      const cand = path.join(EPISODES_OUT_DIR, chEntry.name, fmt, slug);
      if (fs.existsSync(cand)) return cand;
    }
    // Check sliced shorts under ep/<ch>/long/*/shorts/<slug>
    const longRoot = path.join(EPISODES_OUT_DIR, chEntry.name, "long");
    if (fs.existsSync(longRoot)) {
      for (const lDir of fs.readdirSync(longRoot, { withFileTypes: true })) {
        if (!lDir.isDirectory()) continue;
        const sc = path.join(longRoot, lDir.name, "shorts", slug);
        if (fs.existsSync(sc)) return sc;
      }
    }
  }
  return null;
}

function inspectExports(slug: string | null) {
  if (!slug) return { hasRenderedMp4: false, renderedFiles: [] as string[], qaPassed: null as boolean | null, exportsDir: null as string | null };
  const epDir = findEpisodeDir(slug);
  const expDir = epDir ? (fs.existsSync(path.join(epDir, "exports")) ? path.join(epDir, "exports") : path.join(epDir, "outputs")) : "";
  if (!expDir || !fs.existsSync(expDir)) {
    return { hasRenderedMp4: false, renderedFiles: [], qaPassed: null, exportsDir: null };
  }
  const files: string[] = [];
  for (const entry of fs.readdirSync(expDir, { withFileTypes: true })) {
    if (entry.isFile() && /\.(mp4|wav|srt|png)$/i.test(entry.name)) {
      files.push(entry.name);
    }
  }
  const shortsDir = path.join(expDir, "shorts");
  if (fs.existsSync(shortsDir)) {
    for (const entry of fs.readdirSync(shortsDir, { withFileTypes: true })) {
      if (entry.isFile() && /\.mp4$/i.test(entry.name)) {
        files.push(`shorts/${entry.name}`);
      }
    }
  }
  let qaPassed: boolean | null = null;
  const qaFile = path.join(expDir, "qa", "qa_summary.json");
  if (fs.existsSync(qaFile)) {
    try {
      const qa = JSON.parse(fs.readFileSync(qaFile, "utf-8"));
      qaPassed = Boolean(qa.passed);
    } catch {
      qaPassed = null;
    }
  }
  return {
    hasRenderedMp4: files.some((f) => f.endsWith(".mp4")),
    renderedFiles: files,
    qaPassed,
    exportsDir: expDir,
  };
}

function readLocalBacklog(): Episode[] {
  const src = fs.existsSync(BACKLOG_ROOT_PATH) ? BACKLOG_ROOT_PATH : BACKLOG_DASH_PATH;
  const raw = JSON.parse(fs.readFileSync(src, "utf-8"));
  return (Array.isArray(raw) ? raw : raw.episodes || []) as Episode[];
}

function writeLocalEpisodeStatus(episodeId: string, status: EpisodeStatus, scriptGitPath?: string | null) {
  for (const fp of [BACKLOG_ROOT_PATH, BACKLOG_DASH_PATH]) {
    if (!fs.existsSync(fp)) continue;
    try {
      const raw = JSON.parse(fs.readFileSync(fp, "utf-8"));
      const eps: Episode[] = Array.isArray(raw) ? raw : raw.episodes || [];
      let changed = false;
      for (const e of eps) {
        if (e.id === episodeId) {
          e.status = status;
          if (scriptGitPath) e.script_git_path = scriptGitPath;
          changed = true;
        }
      }
      if (changed) {
        fs.writeFileSync(fp, JSON.stringify(raw, null, 2), "utf-8");
      }
    } catch {
      // ignore disk lock
    }
  }
}

export async function updateEpisodeStatusSynced(
  episodeId: string,
  status: EpisodeStatus,
  scriptGitPath?: string | null
): Promise<{ supabaseSynced: boolean; error?: string }> {
  writeLocalEpisodeStatus(episodeId, status, scriptGitPath);
  const sb = getServerSupabase();
  if (!sb) return { supabaseSynced: false };
  const payload: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
  if (scriptGitPath) payload.script_git_path = scriptGitPath;
  const { error } = await sb.from("episodes").update(payload).eq("id", episodeId);
  if (error) return { supabaseSynced: false, error: error.message };
  return { supabaseSynced: true };
}

export async function getEnrichedEpisodes(): Promise<{
  episodes: LocalEpisodeEnriched[];
  source: "supabase" | "local";
  supabaseError?: string;
}> {
  const scriptMap = scanLocalScripts();
  const sb = getServerSupabase();
  let episodes: Episode[] = [];
  let source: "supabase" | "local" = "local";
  let supabaseError: string | undefined;

  if (sb) {
    const { data, error } = await sb.from("episodes").select("*").order("id");
    if (!error && data && data.length > 0) {
      episodes = data as Episode[];
      source = "supabase";
    } else {
      supabaseError = error?.message || "Bảng episodes chưa có dữ liệu (cần chạy DEPLOY_ALL_ONE_SHOT.sql)";
      episodes = readLocalBacklog();
    }
  } else {
    episodes = readLocalBacklog();
  }

  let driveLinks: Record<string, { folder_url?: string; mp4_url?: string }> = {};
  if (fs.existsSync(DRIVE_LINKS_PATH)) {
    try {
      driveLinks = JSON.parse(fs.readFileSync(DRIVE_LINKS_PATH, "utf-8"));
    } catch {
      driveLinks = {};
    }
  }

  const enriched: LocalEpisodeEnriched[] = episodes.map((ep) => {
    const found = scriptMap[ep.id.toUpperCase()];
    const fallbackExists =
      ep.script_git_path && fs.existsSync(path.join(REPO_ROOT, ep.script_git_path))
        ? ep.script_git_path
        : null;
    const localScriptPath = found?.scriptPath || fallbackExists;
    const derivedSlug = localScriptPath
      ? path.basename(path.dirname(localScriptPath))
      : null;
    const localSlug = found?.slug || derivedSlug || null;
    const exp = inspectExports(localSlug);
    const dl = driveLinks[ep.id.toUpperCase()];
    return {
      ...ep,
      drive_folder_url: ep.drive_folder_url || dl?.folder_url || null,
      localScriptPath,
      localSlug,
      hasRenderedMp4: exp.hasRenderedMp4,
      renderedFiles: exp.renderedFiles,
      qaPassed: exp.qaPassed,
      exportsDir: exp.exportsDir,
    };
  });

  return { episodes: enriched, source, supabaseError };
}

export function getLocalJobs(): LocalJob[] {
  // Auto-prune finished/cancelled jobs so completed progress bars close immediately
  state.jobs = state.jobs.filter(
    (j) => j.status === "running" || j.status === "queued" || j.status === "failed"
  );
  return state.jobs;
}

export function dismissLocalJob(jobId: string): boolean {
  if (jobId === "failed" || jobId === "all") {
    const before = state.jobs.length;
    state.jobs = state.jobs.filter((j) => j.status === "running" || j.status === "queued");
    return state.jobs.length !== before;
  }
  const idx = state.jobs.findIndex((j) => j.id === jobId);
  if (idx === -1) return false;
  if (state.jobs[idx].status === "running" || state.jobs[idx].status === "queued") {
    return false;
  }
  state.jobs.splice(idx, 1);
  return true;
}

export async function enqueueLocalRender(
  episodeIds: string[],
  mode: JobType = "full_pipeline",
  concurrency = 8
): Promise<{ queued: LocalJob[]; skipped: { id: string; reason: string }[] }> {
  const { episodes } = await getEnrichedEpisodes();
  const byId = new Map(episodes.map((e) => [e.id, e]));
  const queued: LocalJob[] = [];
  const skipped: { id: string; reason: string }[] = [];
  const sb = getServerSupabase();

  for (const id of episodeIds) {
    const ep = byId.get(id);
    if (!ep) {
      skipped.push({ id, reason: "Không tìm thấy tập trong backlog" });
      continue;
    }
    if (!ep.localScriptPath) {
      skipped.push({ id, reason: "Chưa có file kịch bản .md trong content/episodes/" });
      continue;
    }
    const resolvedMode: JobType =
      mode === "full_pipeline" && ep.format === "short" ? "short_only" : mode;

    // MANDATORY RULE: Immediately transition status to "rendering" (Đang sản xuất) in Supabase + local JSON!
    await updateEpisodeStatusSynced(ep.id, "rendering", ep.localScriptPath);

    let supabaseJobId: string | null = null;
    if (sb) {
      const caps =
        ep.language === "en"
          ? ["remotion", "kokoro_en", "ffmpeg"]
          : ["remotion", "vieneu_vi", "ffmpeg"];
      const { data } = await sb
        .from("render_jobs")
        .insert({
          episode_id: ep.id,
          channel_id: ep.channel_id,
          job_type: resolvedMode,
          priority: 80,
          status: "running",
          stage: "queued",
          progress_pct: 2,
          required_capabilities: caps,
          script_git_path: ep.localScriptPath,
          started_at: new Date().toISOString(),
        })
        .select("id")
        .single();
      supabaseJobId = data?.id || null;
    }

    // Remove any previous failed card for this same episode before re-queueing
    state.jobs = state.jobs.filter(
      (j) => !(j.episodeId === ep.id && (j.status === "failed" || j.status === "done" || j.status === "cancelled"))
    );

    const job: LocalJob = {
      id: `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      episodeId: ep.id,
      channelId: ep.channel_id,
      title: ep.title,
      slug: ep.localSlug || ep.id.toLowerCase(),
      scriptPath: ep.localScriptPath,
      mode: resolvedMode,
      concurrency,
      status: "queued",
      stage: "Đang chờ tới lượt...",
      progressPct: 2,
      startedAt: null,
      finishedAt: null,
      logs: [`[GUI] Đã chuyển trạng thái ${ep.id} -> Đang sản xuất (rendering). Chế độ: ${resolvedMode}`],
      supabaseJobId,
    };
    state.jobs.unshift(job);
    queued.push(job);
  }

  if (state.jobs.length > 40) state.jobs.length = 40;
  void pumpQueue();
  return { queued, skipped };
}

async function syncJobToSupabase(job: LocalJob) {
  if (!job.supabaseJobId) return;
  const sb = getServerSupabase();
  if (!sb) return;
  await sb
    .from("render_jobs")
    .update({
      status: job.status === "running" ? "running" : job.status,
      stage: job.stage,
      progress_pct: job.progressPct,
      log_tail: job.logs.slice(-25).join("\n"),
      error_message: job.error || null,
      finished_at: job.finishedAt,
    })
    .eq("id", job.supabaseJobId);
}

async function pumpQueue() {
  if (state.isLoopRunning) return;
  state.isLoopRunning = true;
  try {
    while (true) {
      // Pick oldest queued job (FIFO)
      const next = [...state.jobs].reverse().find((j) => j.status === "queued");
      if (!next) break;
      await runSingleJob(next);
    }
  } finally {
    state.isLoopRunning = false;
  }
}

function runSingleJob(job: LocalJob): Promise<void> {
  return new Promise((resolve) => {
    job.status = "running";
    job.startedAt = new Date().toISOString();
    job.stage = "Khởi động pipeline (TTS + Remotion)";
    job.progressPct = 5;
    state.activeJobId = job.id;

    const pyExe = fs.existsSync(DEFAULT_PYTHON) ? DEFAULT_PYTHON : "python";
    const args = [
      path.join(REPO_ROOT, "pipeline", "run_episode.py"),
      path.join(REPO_ROOT, job.scriptPath),
      "--mode",
      job.mode,
      "--precision",
      "fp32",
      "--pace",
      "1.0",
      "--concurrency",
      String(job.concurrency || 8),
    ];

    job.logs.push(`$ ${pyExe} pipeline/run_episode.py ${job.scriptPath} --mode ${job.mode}`);
    void syncJobToSupabase(job);

    const child = spawn(pyExe, args, {
      cwd: REPO_ROOT,
      env: { ...process.env, PYTHONUNBUFFERED: "1", PYTHONUTF8: "1" },
      windowsHide: true,
    });
    state.activeChild = child;

    let lastSyncMs = Date.now();
    const handleChunk = (buf: Buffer) => {
      const lines = buf.toString("utf-8").split(/\r?\n/);
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;
        // Parse [PROGRESS stage=tts pct=18] ...
        const pm = line.match(/\[PROGRESS\s+stage=([^\s]+)\s+pct=(\d+)\]\s*(.*)/);
        if (pm) {
          job.stage = `${pm[1]}: ${pm[3] || pm[1]}`;
          job.progressPct = Math.min(99, Math.max(job.progressPct, Number(pm[2])));
        }
        // Parse Remotion Rendered 1200/9000
        const rm = line.match(/Rendered\s+(\d+)\/(\d+)/);
        if (rm) {
          const cur = Number(rm[1]);
          const tot = Math.max(1, Number(rm[2]));
          if (cur % 60 === 0 || cur === tot) {
            job.stage = `Remotion rendering (${cur}/${tot} frames)`;
            const ratio = cur / tot;
            job.progressPct = Math.min(92, Math.max(job.progressPct, Math.round(45 + ratio * 42)));
          } else {
            continue; // keep logs crisp!
          }
        }
        job.logs.push(line);
        if (job.logs.length > 160) job.logs.splice(0, job.logs.length - 160);
      }
      if (Date.now() - lastSyncMs > 4000) {
        lastSyncMs = Date.now();
        void syncJobToSupabase(job);
      }
    };

    child.stdout.on("data", handleChunk);
    child.stderr.on("data", handleChunk);

    let settled = false;
    const finalize = async (code: number | null, spawnErr?: Error) => {
      if (settled) return;
      settled = true;
      state.activeChild = null;
      state.activeJobId = null;
      job.finishedAt = new Date().toISOString();

      if (job.status === "cancelled") {
        await updateEpisodeStatusSynced(job.episodeId, "scripted");
        await syncJobToSupabase(job);
        state.jobs = state.jobs.filter((j) => j.id !== job.id);
      } else if (!spawnErr && code === 0) {
        const nextStatus: EpisodeStatus = job.mode === "stills_qa" ? "scripted" : "qa_review";
        job.status = "done";
        job.progressPct = 100;
        job.stage =
          job.mode === "stills_qa"
            ? "Hoàn tất Stills · Sẵn sàng render"
            : "Hoàn tất · Chờ duyệt QA";
        job.logs.push(`[GUI] Hoàn tất thành công (exit 0). Chuyển trạng thái -> ${nextStatus}.`);
        await updateEpisodeStatusSynced(job.episodeId, nextStatus);
        await syncJobToSupabase(job);
        // Auto-remove completed job so the progress panel closes automatically once done
        state.jobs = state.jobs.filter((j) => j.id !== job.id);
      } else {
        job.status = "failed";
        job.error = spawnErr
          ? `Không khởi động được pipeline: ${spawnErr.message}`
          : `Pipeline thoát với mã lỗi ${code}`;
        job.stage = spawnErr
          ? "Lỗi khởi động · Đã trả về Sẵn sàng render"
          : `Lỗi (exit ${code}) · Đã trả về Sẵn sàng render`;
        job.logs.push(
          `[GUI] ${job.error}. Tự động đưa ${job.episodeId} về trạng thái Sẵn sàng render (scripted).`
        );
        await updateEpisodeStatusSynced(job.episodeId, "scripted");
        await syncJobToSupabase(job);
      }
      resolve();
    };

    child.on("error", (err) => {
      void finalize(1, err);
    });

    child.on("close", (code) => {
      void finalize(code);
    });
  });
}

export async function cancelLocalJob(jobId: string): Promise<boolean> {
  const job = state.jobs.find((j) => j.id === jobId);
  if (!job) return false;
  job.status = "cancelled";
  job.stage = "Đã hủy bởi người dùng";
  job.finishedAt = new Date().toISOString();
  if (state.activeJobId === jobId && state.activeChild?.pid) {
    try {
      spawn("taskkill", ["/PID", String(state.activeChild.pid), "/T", "/F"], { windowsHide: true });
    } catch {
      state.activeChild.kill();
    }
  }
  await updateEpisodeStatusSynced(job.episodeId, "scripted");
  await syncJobToSupabase(job);
  state.jobs = state.jobs.filter((j) => j.id !== jobId);
  return true;
}
