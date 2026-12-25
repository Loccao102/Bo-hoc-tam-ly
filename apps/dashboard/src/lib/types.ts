export type ChannelId =
  | "bhtl"
  | "mindbull"
  | "loccao"
  | "global-biz"
  | "global-geo"
  | "global-history"
  | "vn-geo"
  | "vn-sport"
  | "vn-history"
  | "vn-lit"
  | "vn-teardown";

export interface ChannelInfo {
  id: ChannelId;
  name: string;
  handle: string;
  group: "core" | "expansion";
  lang: string;
  mode: "SHORT" | "DUAL";
  subtitle: string;
  dotColor: string;
}

export const ALL_CHANNELS: ChannelInfo[] = [
  {
    id: "bhtl",
    name: "Bò Học Tâm Lý",
    handle: "@bohoctamly",
    group: "core",
    lang: "Tiếng Việt · 16:9 & 9:16",
    mode: "DUAL",
    subtitle: "Giọng Giáo sư VieNeu + Paper Zine 1C",
    dotColor: "bg-amber-500",
  },
  {
    id: "mindbull",
    name: "MindBull EN",
    handle: "@mindbullen",
    group: "core",
    lang: "English · Tạm dừng",
    mode: "DUAL",
    subtitle: "Đã dừng sản xuất kịch bản mới (giữ nguyên file cũ)",
    dotColor: "bg-slate-500",
  },
  {
    id: "loccao",
    name: "Loc Cao",
    handle: "@loccao",
    group: "core",
    lang: "Tiếng Việt · 16:9 & 9:16",
    mode: "DUAL",
    subtitle: "Giọng thật Loc Cao · Bao Motion + Prompt Kit",
    dotColor: "bg-violet-600",
  },
  {
    id: "global-biz",
    name: "Ledger & Lore",
    handle: "@ledgerandlore",
    group: "expansion",
    lang: "English · 16:9 & 9:16",
    mode: "DUAL",
    subtitle: "Kokoro-82M · Business & Corporate Autopsy",
    dotColor: "bg-amber-400",
  },
  {
    id: "global-geo",
    name: "Atlas & Ash",
    handle: "@atlasandash",
    group: "expansion",
    lang: "English · 16:9 & 9:16",
    mode: "DUAL",
    subtitle: "Kokoro-82M · Geopolitics & History",
    dotColor: "bg-red-600",
  },
  {
    id: "global-history",
    name: "Chronos & Crown",
    handle: "@chronosandcrown",
    group: "expansion",
    lang: "English · 16:9 & 9:16",
    mode: "DUAL",
    subtitle: "Kokoro-82M · Military History & Empires",
    dotColor: "bg-yellow-500",
  },
  {
    id: "vn-geo",
    name: "Bò Học Địa Lý",
    handle: "@bohocdialy",
    group: "expansion",
    lang: "Tiếng Việt · Long-First (16:9 → 20/60/20)",
    mode: "DUAL",
    subtitle: "ToonEngine v5 · Hải Đăng storyteller · Địa chính trị",
    dotColor: "bg-sky-400",
  },
  {
    id: "vn-sport",
    name: "Sa Bàn 90'",
    handle: "@saban90",
    group: "expansion",
    lang: "Tiếng Việt · 9:16",
    mode: "SHORT",
    subtitle: "VieNeu-TTS · Chiến Thuật Bóng Đá",
    dotColor: "bg-lime-500",
  },
  {
    id: "vn-history",
    name: "Bò Học Lịch Sử",
    handle: "@bohoclichsu",
    group: "expansion",
    lang: "Tiếng Việt · Long-First (16:9 → 20/60/20)",
    mode: "DUAL",
    subtitle: "ToonEngine v5 · Hải Đăng storyteller · Sử Việt & Thế Giới",
    dotColor: "bg-red-800",
  },
  {
    id: "vn-lit",
    name: "Bò Học Văn",
    handle: "@bohocvan",
    group: "expansion",
    lang: "Tiếng Việt · Long-First (16:9 → 20/60/20)",
    mode: "DUAL",
    subtitle: "ToonEngine v5 · Hải Đăng storyteller · Văn học Việt Nam",
    dotColor: "bg-rose-700",
  },
  {
    id: "vn-teardown",
    name: "Bò Bóc Giá",
    handle: "@bobocgia",
    group: "expansion",
    lang: "Tiếng Việt · 9:16",
    mode: "SHORT",
    subtitle: "VieNeu-TTS + BullHost · Giải Mã Giá Cả",
    dotColor: "bg-cyan-500",
  },
];

export const ALL_CHANNEL_IDS: ChannelId[] = ALL_CHANNELS.map((c) => c.id);

export type EpisodeStatus =
  | "idea"
  | "duplicate_blocked"
  | "researched"
  | "scripted"
  | "queued"
  | "rendering"
  | "qa_review"
  | "approved"
  | "published";

export type JobType =
  | "full_pipeline"
  | "short_only"
  | "stills_qa"
  | "re_slice_shorts"
  | "audio_only";

export type JobStatus =
  | "queued"
  | "claimed"
  | "running"
  | "qa_failed"
  | "done"
  | "failed"
  | "cancelled";

export interface Episode {
  id: string;
  channel_id: ChannelId;
  format: "longform" | "short";
  source_type: "original" | "longform_derived" | "independent";
  parent_episode_id: string | null;
  research_pack_id: string | null;
  month_bucket: string | null;
  week_label: string | null;
  pillar: string | null;
  title: string;
  hook_angle: string | null;
  evidence_summary: string | null;
  thesis: string | null;
  cta_asset: string | null;
  narrative_fingerprint: string | null;
  language: string;
  status: EpisodeStatus;
  overlap_note: string | null;
  production_note: string | null;
  publish_status: string | null;
  script_git_path: string | null;
  drive_folder_url?: string | null;
  youtube_url?: string | null;
}

export interface ResearchPack {
  id: string;
  topic_slug: string;
  title: string;
  lane: string;
  linked_episodes?: string[];
  rights_verified: boolean;
  git_path: string | null;
}

export interface WorkerMachine {
  id: string;
  name: string;
  hostname: string | null;
  os: string | null;
  cpu_cores: number | null;
  ram_gb: number | null;
  capabilities: string[];
  status: "online" | "busy" | "offline" | "paused";
  current_job_id: string | null;
  current_episode_id: string | null;
  current_stage: string | null;
  current_progress: number;
  git_sha: string | null;
  last_heartbeat_at: string;
}

export interface RenderJob {
  id: string;
  episode_id: string;
  channel_id: ChannelId;
  job_type: JobType;
  priority: number;
  status: JobStatus;
  assigned_machine_id: string | null;
  stage: string;
  progress_pct: number;
  eta_sec: number | null;
  log_tail: string | null;
  error_message: string | null;
  script_git_path: string | null;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
}

export interface QaReport {
  id: string;
  job_id: string | null;
  episode_id: string;
  passed: boolean;
  lufs: number | null;
  true_peak_db: number | null;
  duration_sec: number | null;
  asr_match_pct: number | null;
  max_static_sec: number | null;
  contact_sheet_url: string | null;
  cover_16x9_url: string | null;
  cover_9x16_url: string | null;
  drive_links: { label: string; url: string }[];
  warnings: string[];
  reviewer_decision: "pending" | "approved" | "rejected";
  reviewer_notes: string | null;
  created_at: string;
}

export const CHANNEL_META: Record<
  ChannelId,
  { name: string; short: string; color: string; badge: string; accentHex: string }
> = {
  bhtl: {
    name: "Bò Học Tâm Lý",
    short: "BHTL · VI",
    color: "text-amber-300",
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    accentHex: "#D45243",
  },
  mindbull: {
    name: "MindBull EN (Tạm dừng)",
    short: "MindBull · PAUSED",
    color: "text-slate-400",
    badge: "bg-slate-500/15 text-slate-400 border-slate-500/30",
    accentHex: "#64748B",
  },
  loccao: {
    name: "Loc Cao",
    short: "Loc Cao · VI",
    color: "text-violet-300",
    badge: "bg-violet-500/15 text-violet-300 border-violet-500/30",
    accentHex: "#7C5CFF",
  },
  "global-biz": {
    name: "Ledger & Lore",
    short: "Ledger · EN",
    color: "text-amber-300",
    badge: "bg-amber-400/15 text-amber-300 border-amber-400/30",
    accentHex: "#F59E0B",
  },
  "global-geo": {
    name: "Atlas & Ash",
    short: "Atlas · EN",
    color: "text-red-300",
    badge: "bg-red-600/15 text-red-300 border-red-600/30",
    accentHex: "#DC2626",
  },
  "global-history": {
    name: "Chronos & Crown",
    short: "Chronos · EN",
    color: "text-yellow-300",
    badge: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30",
    accentHex: "#D4AF37",
  },
  "vn-geo": {
    name: "Bò Học Địa Lý",
    short: "Bò Địa Lý · VI",
    color: "text-sky-300",
    badge: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    accentHex: "#0EA5E9",
  },
  "vn-sport": {
    name: "Sa Bàn 90'",
    short: "Sa Bàn · VI",
    color: "text-lime-300",
    badge: "bg-lime-500/15 text-lime-300 border-lime-500/30",
    accentHex: "#84CC16",
  },
  "vn-history": {
    name: "Bò Học Lịch Sử",
    short: "Bò Sử · VI",
    color: "text-rose-300",
    badge: "bg-red-800/20 text-rose-300 border-red-800/40",
    accentHex: "#991B1B",
  },
  "vn-lit": {
    name: "Bò Học Văn",
    short: "Bò Văn · VI",
    color: "text-rose-200",
    badge: "bg-rose-700/20 text-rose-200 border-rose-700/40",
    accentHex: "#881337",
  },
  "vn-teardown": {
    name: "Bò Bóc Giá",
    short: "Bóc Giá · VI",
    color: "text-cyan-300",
    badge: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    accentHex: "#06B6D4",
  },
};

export const PIPELINE_STAGES = [
  { key: "git_pull", label: "Git Pull" },
  { key: "import_dsl", label: "DSL Parse" },
  { key: "tts", label: "TTS Voice" },
  { key: "asr_align", label: "ASR Sync" },
  { key: "audio_mix", label: "Music/LUFS" },
  { key: "render_master", label: "Render 16:9" },
  { key: "slice_shorts", label: "Slice 9:16" },
  { key: "qa_gate", label: "QA Gate" },
  { key: "drive_upload", label: "Drive Sync" },
] as const;
