export type ChannelId = "bhtl" | "mindbull" | "loccao";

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
    name: "MindBull EN",
    short: "MindBull · EN",
    color: "text-teal-300",
    badge: "bg-teal-500/15 text-teal-300 border-teal-500/30",
    accentHex: "#2C7A7B",
  },
  loccao: {
    name: "Loc Cao",
    short: "Loc Cao · VI",
    color: "text-violet-300",
    badge: "bg-violet-500/15 text-violet-300 border-violet-500/30",
    accentHex: "#7C5CFF",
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
