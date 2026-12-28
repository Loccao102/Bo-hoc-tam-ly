"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronRight,
  Clapperboard,
  Database,
  ExternalLink,
  FileText,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings,
  Square,
  Terminal,
  X,
} from "lucide-react";
import { PublishModal } from "@/components/PublishModal";
import { PublishingHub } from "@/components/PublishingHub";
import type { LocalEpisodeEnriched, LocalJob } from "@/lib/localRunner";
import { ALL_CHANNELS, type ChannelId, type EpisodeStatus, type JobType } from "@/lib/types";

const CORE_CHANNELS = ALL_CHANNELS.filter((c) => c.group === "core" && c.id !== "mindbull");
const EXPANSION_CHANNELS = ALL_CHANNELS.filter((c) => c.group === "expansion");

const STATUS_META: Record<
  EpisodeStatus,
  { label: string; dot: string; pill: string }
> = {
  idea: {
    label: "Ý tưởng",
    dot: "bg-zinc-400",
    pill: "bg-zinc-100 text-zinc-700 border-zinc-200",
  },
  duplicate_blocked: {
    label: "Chặn trùng",
    dot: "bg-rose-400",
    pill: "bg-rose-50 text-rose-700 border-rose-200",
  },
  researched: {
    label: "Đã nghiên cứu",
    dot: "bg-sky-500",
    pill: "bg-sky-50 text-sky-800 border-sky-200",
  },
  scripted: {
    label: "Sẵn sàng render",
    dot: "bg-indigo-500",
    pill: "bg-indigo-50 text-indigo-800 border-indigo-200",
  },
  queued: {
    label: "Chờ render",
    dot: "bg-amber-500",
    pill: "bg-amber-50 text-amber-800 border-amber-200",
  },
  rendering: {
    label: "Đang sản xuất",
    dot: "bg-orange-500",
    pill: "bg-orange-50 text-orange-800 border-orange-300",
  },
  qa_review: {
    label: "Chờ duyệt QA",
    dot: "bg-emerald-500",
    pill: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  approved: {
    label: "Đã chốt tập",
    dot: "bg-emerald-600",
    pill: "bg-emerald-600 text-white border-emerald-600",
  },
  published: {
    label: "Đã đăng",
    dot: "bg-zinc-800",
    pill: "bg-zinc-800 text-white border-zinc-800",
  },
};

const ALL_STATUSES: EpisodeStatus[] = [
  "idea",
  "researched",
  "scripted",
  "queued",
  "rendering",
  "qa_review",
  "approved",
  "published",
  "duplicate_blocked",
];

type QuickFilter =
  | "all"
  | "ready"
  | "longform"
  | "short"
  | "rendering"
  | "qa_review"
  | "approved";

interface ApiStateResponse {
  episodes: LocalEpisodeEnriched[];
  jobs: LocalJob[];
  source: "supabase" | "local";
  supabase: {
    configured: boolean;
    url: string;
    hasServiceKey: boolean;
    error: string | null;
  };
}

export const StudioGui: React.FC = () => {
  const [workspace, setWorkspace] = useState<"production" | "publishing">("production");
  const [channel, setChannel] = useState<ChannelId>("bhtl");
  const [coreOpen, setCoreOpen] = useState(true);
  const [expansionOpen, setExpansionOpen] = useState(true);
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("all");
  const [search, setSearch] = useState("");
  const [concurrency, setConcurrency] = useState(8);

  const [episodes, setEpisodes] = useState<LocalEpisodeEnriched[]>([]);
  const [jobs, setJobs] = useState<LocalJob[]>([]);
  const [source, setSource] = useState<"supabase" | "local">("local");
  const [sbInfo, setSbInfo] = useState<ApiStateResponse["supabase"]>({
    configured: false,
    url: "",
    hasServiceKey: false,
    error: null,
  });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
  const prevJobsRef = useRef<Map<string, LocalJob>>(new Map());

  // Script Editor Modal
  const [editorState, setEditorState] = useState<{
    open: boolean;
    episodeId: string;
    title: string;
    path: string;
    content: string;
    saving: boolean;
  }>({ open: false, episodeId: "", title: "", path: "", content: "", saving: false });

  // Supabase Settings Modal
  const [cfgModal, setCfgModal] = useState(false);
  const [publishModal, setPublishModal] = useState<{
    open: boolean;
    tab: "publish" | "config";
    episodeId: string | null;
  }>({ open: false, tab: "publish", episodeId: null });
  const [cfgUrl, setCfgUrl] = useState("");
  const [cfgAnon, setCfgAnon] = useState("");
  const [cfgService, setCfgService] = useState("");
  const [cfgSaving, setCfgSaving] = useState(false);
  const [cfgMsg, setCfgMsg] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 4500);
  }, []);

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch("/api/local/state", { cache: "no-store" });
      if (!res.ok) return;
      const data: ApiStateResponse = await res.json();
      const nextJobs = data.jobs || [];
      const nextEpById = new Map((data.episodes || []).map((e) => [e.id, e]));
      const nextJobById = new Map(nextJobs.map((j) => [j.id, j]));

      // Detect newly finished (auto-closed) or newly failed render jobs for clean toast feedback
      for (const [jid, prevJob] of prevJobsRef.current.entries()) {
        if (prevJob.status === "running" || prevJob.status === "queued") {
          const curJob = nextJobById.get(jid);
          if (!curJob) {
            const epNow = nextEpById.get(prevJob.episodeId);
            if (epNow?.status === "qa_review") {
              notify(`Hoàn tất ${prevJob.episodeId} → Chờ duyệt QA.`);
            }
          } else if (curJob.status === "failed") {
            notify(`Lỗi render ${curJob.episodeId} → Đã trả về Sẵn sàng render.`);
          }
        }
      }
      prevJobsRef.current = nextJobById;

      setEpisodes(data.episodes || []);
      setJobs(nextJobs);
      setSource(data.source);
      setSbInfo(data.supabase);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void fetchState();
    const timer = setInterval(fetchState, 2500);
    return () => clearInterval(timer);
  }, [fetchState]);

  const channelCounts = useMemo(() => {
    const out = Object.fromEntries(
      ALL_CHANNELS.map((c) => [c.id, { total: 0, scripted: 0, rendering: 0, done: 0 }])
    ) as Record<
      ChannelId,
      { total: number; scripted: number; rendering: number; done: number }
    >;
    for (const e of episodes) {
      const c = out[e.channel_id];
      if (!c) continue;
      c.total++;
      if (e.localScriptPath) c.scripted++;
      if (e.status === "rendering" || e.status === "queued") c.rendering++;
      if (
        e.hasRenderedMp4 ||
        e.status === "qa_review" ||
        e.status === "approved" ||
        e.status === "published"
      ) {
        c.done++;
      }
    }
    return out;
  }, [episodes]);

  const currentChannelMeta = ALL_CHANNELS.find((c) => c.id === channel) || ALL_CHANNELS[0];
  const currentStats = channelCounts[channel] || { total: 0, scripted: 0, rendering: 0, done: 0 };

  const isEpisodeDoneOrActive = (e: LocalEpisodeEnriched) =>
    e.status === "qa_review" ||
    e.status === "approved" ||
    e.status === "published" ||
    e.status === "rendering" ||
    e.status === "queued" ||
    (e.hasRenderedMp4 && e.status !== "scripted");

  const isReadyToRender = (e: LocalEpisodeEnriched) =>
    Boolean(e.localScriptPath) && !isEpisodeDoneOrActive(e);

  const filteredEpisodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return episodes
      .filter((e) => e.channel_id === channel)
      .filter((e) => {
        if (quickFilter === "ready") return isReadyToRender(e);
        if (quickFilter === "longform") return e.format === "longform";
        if (quickFilter === "short") return e.format === "short";
        if (quickFilter === "rendering") return e.status === "rendering" || e.status === "queued";
        if (quickFilter === "qa_review") return e.status === "qa_review";
        if (quickFilter === "approved") return e.status === "approved" || e.status === "published";
        return true;
      })
      .filter((e) => {
        if (!q) return true;
        return (
          e.id.toLowerCase().includes(q) ||
          e.title.toLowerCase().includes(q) ||
          (e.research_pack_id || "").toLowerCase().includes(q) ||
          (e.pillar || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const score = (x: LocalEpisodeEnriched) =>
          (x.status === "rendering" ? 100 : 0) +
          (isReadyToRender(x) ? 60 : x.localScriptPath ? 25 : 0) +
          (x.format === "longform" ? 10 : 0);
        const diff = score(b) - score(a);
        return diff !== 0 ? diff : a.id.localeCompare(b.id);
      });
  }, [episodes, channel, quickFilter, search]);

  const startRender = async (episodeIds: string[], mode: JobType) => {
    const res = await fetch("/api/local/render", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ episodeIds, mode, concurrency }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(`Lỗi: ${data.error || "Không thể bắt đầu render"}`);
      return;
    }
    const qCount = data.queued?.length || 0;
    const sCount = data.skipped?.length || 0;
    if (qCount > 0) {
      setExpandedJobId(data.queued[0].id);
      notify(
        `Đã chuyển ${qCount} tập sang "Đang sản xuất" và bắt đầu hàng đợi render.` +
          (sCount ? ` (Bỏ qua ${sCount} tập chưa có kịch bản)` : "")
      );
      setSelectedIds(new Set());
    } else if (sCount > 0) {
      notify(`Không thể render: ${data.skipped[0].reason}`);
    }
    await fetchState();
  };

  const changeStatus = async (episodeId: string, status: EpisodeStatus) => {
    setEpisodes((prev) =>
      prev.map((e) => (e.id === episodeId ? { ...e, status } : e))
    );
    const res = await fetch("/api/local/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ episodeId, status }),
    });
    const data = await res.json();
    notify(
      `${episodeId} → ${STATUS_META[status].label}` +
        (data.supabaseSynced ? " · Đã đồng bộ Supabase" : " · Đã lưu Local")
    );
  };

  const cancelJob = async (jobId: string) => {
    await fetch(`/api/local/render?jobId=${encodeURIComponent(jobId)}`, {
      method: "DELETE",
    });
    notify("Đã dừng render và trả tập về trạng thái Sẵn sàng render.");
    await fetchState();
  };

  const dismissJob = async (jobId: string) => {
    await fetch(
      `/api/local/render?jobId=${encodeURIComponent(jobId)}&dismiss=1`,
      { method: "DELETE" }
    );
    await fetchState();
  };

  const openFolder = async (slug: string) => {
    const res = await fetch("/api/local/open-folder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    });
    if (!res.ok) {
      const d = await res.json();
      notify(d.error || "Chưa có thư mục thành phẩm.");
    }
  };

  const openScriptEditor = async (ep: LocalEpisodeEnriched) => {
    if (!ep.localScriptPath) return;
    const res = await fetch(
      `/api/local/script?path=${encodeURIComponent(ep.localScriptPath)}`
    );
    if (!res.ok) {
      notify("Không mở được file kịch bản.");
      return;
    }
    const data = await res.json();
    setEditorState({
      open: true,
      episodeId: ep.id,
      title: ep.title,
      path: data.path,
      content: data.content,
      saving: false,
    });
  };

  const saveScript = async () => {
    setEditorState((s) => ({ ...s, saving: true }));
    const res = await fetch("/api/local/script", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: editorState.path,
        content: editorState.content,
      }),
    });
    setEditorState((s) => ({ ...s, saving: false }));
    if (res.ok) {
      notify(`Đã lưu kịch bản ${editorState.episodeId}.`);
      setEditorState((s) => ({ ...s, open: false }));
    } else {
      notify("Lỗi khi lưu kịch bản.");
    }
  };

  const saveSupabaseSettings = async () => {
    setCfgSaving(true);
    setCfgMsg(null);
    const res = await fetch("/api/local/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: cfgUrl,
        anonKey: cfgAnon,
        serviceRoleKey: cfgService,
      }),
    });
    const data = await res.json();
    setCfgSaving(false);
    if (!res.ok) {
      setCfgMsg(`Lỗi: ${data.error}`);
      return;
    }
    if (data.connected) {
      setCfgMsg(
        `Kết nối Supabase thành công — đọc thấy ${data.episodeCount} tập trong bảng episodes.`
      );
      await fetchState();
    } else {
      setCfgMsg(data.warning || "Đã lưu .env.local nhưng chưa đọc được bảng episodes.");
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectUnrenderedInChannel = () => {
    const ready = filteredEpisodes.filter((e) => isReadyToRender(e));
    if (ready.length === 0) {
      notify("Hiện không còn tập nào có kịch bản mới chưa render trong danh sách này.");
      return;
    }
    setSelectedIds(new Set(ready.map((e) => e.id)));
  };

  const visibleJobs = jobs.filter(
    (j) => j.status === "running" || j.status === "queued" || j.status === "failed"
  );
  const activeJobs = visibleJobs.filter(
    (j) => j.status === "running" || j.status === "queued"
  );
  const failedJobs = visibleJobs.filter((j) => j.status === "failed");

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#18181B] lg:flex-row">
      {/* LEFT SIDEBAR — CALM EDITORIAL NAVIGATION */}
      <aside className="w-full shrink-0 border-b border-[#E6E3DC] bg-[#F2F0EB] lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1F6F78] text-white shadow-xs">
            <Film className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-zinc-900">
              Media Factory
            </div>
            <div className="text-xs text-zinc-500">Local Studio · {ALL_CHANNELS.length} Kênh</div>
          </div>
        </div>

        {/* WORKSPACE SWITCHER: PRODUCTION VS PUBLISHING */}
        <div className="px-4 pb-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#E2DFD7] bg-[#E8E5DD]/70 p-1">
            <button
              onClick={() => setWorkspace("production")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition ${
                workspace === "production"
                  ? "bg-white text-[#1F6F78] shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              <Clapperboard className="h-3.5 w-3.5" />
              Sản xuất
            </button>
            <button
              onClick={() => setWorkspace("publishing")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition ${
                workspace === "publishing"
                  ? "bg-white text-rose-600 shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              <Send className="h-3.5 w-3.5" />
              Đăng video
            </button>
          </div>
        </div>

        {/* 8 CHANNEL NAVIGATION (2 COLLAPSIBLE SECTIONS) */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-2 space-y-3">
          {/* Core channels */}
          <div>
            <button
              type="button"
              onClick={() => setCoreOpen((v) => !v)}
              className="mb-1.5 flex w-full items-center justify-between px-2 py-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 hover:text-zinc-800"
            >
              <span>Kênh đang chạy ({CORE_CHANNELS.length})</span>
              {coreOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
            {coreOpen && (
              <nav className="space-y-1">
                {CORE_CHANNELS.map((ch) => {
                  const st = channelCounts[ch.id] || { total: 0, scripted: 0, rendering: 0, done: 0 };
                  const isActive = channel === ch.id;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => {
                        setChannel(ch.id);
                        setSelectedIds(new Set());
                      }}
                      className={`w-full rounded-xl px-3 py-2.5 text-left transition ${
                        isActive
                          ? "bg-white text-zinc-950 shadow-xs ring-1 ring-[#E2DFD7]"
                          : "text-zinc-600 hover:bg-white/60 hover:text-zinc-900"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${ch.dotColor}`} />
                          <span className="truncate text-sm font-semibold">{ch.name}</span>
                        </div>
                        <span className="tabular-nums text-xs font-medium text-zinc-500">
                          {st.total}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between pl-4.5 text-[11px] text-zinc-500">
                        <span className="truncate">{ch.lang}</span>
                        {st.rendering > 0 ? (
                          <span className="shrink-0 font-semibold text-orange-600">
                            {st.rendering} chạy
                          </span>
                        ) : (
                          <span className="shrink-0">{st.scripted} .md</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </nav>
            )}
          </div>

          {/* Expansion channels */}
          <div>
            <button
              type="button"
              onClick={() => setExpansionOpen((v) => !v)}
              className="mb-1.5 flex w-full items-center justify-between px-2 py-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 hover:text-zinc-800"
            >
              <span>Kênh mở rộng ({EXPANSION_CHANNELS.length})</span>
              {expansionOpen ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
            {expansionOpen && (
              <nav className="space-y-1">
                {EXPANSION_CHANNELS.map((ch) => {
                  const st = channelCounts[ch.id] || { total: 0, scripted: 0, rendering: 0, done: 0 };
                  const isActive = channel === ch.id;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => {
                        setChannel(ch.id);
                        setSelectedIds(new Set());
                      }}
                      className={`w-full rounded-xl px-3 py-2.5 text-left transition ${
                        isActive
                          ? "bg-white text-zinc-950 shadow-xs ring-1 ring-[#E2DFD7]"
                          : "text-zinc-600 hover:bg-white/60 hover:text-zinc-900"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${ch.dotColor}`} />
                          <span className="truncate text-sm font-semibold">{ch.name}</span>
                        </div>
                        <span className="tabular-nums text-xs font-medium text-zinc-500">
                          {st.total}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between pl-4.5 text-[11px] text-zinc-500">
                        <span className="truncate">{ch.lang}</span>
                        {st.rendering > 0 ? (
                          <span className="shrink-0 font-semibold text-orange-600">
                            {st.rendering} chạy
                          </span>
                        ) : (
                          <span className="shrink-0">{st.scripted} .md</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </nav>
            )}
          </div>

          {/* QUICK FILTERS (ONLY IN PRODUCTION WORKSPACE) */}
          {workspace === "production" && (
            <div className="pt-2">
              <div className="mb-1.5 px-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Lọc nhanh sản xuất
              </div>
              <div className="space-y-0.5">
                {(
                  [
                    { id: "all", label: "Tất cả các tập" },
                    { id: "ready", label: "Sẵn sàng render (có .md)" },
                    { id: "longform", label: "Video dài 16:9" },
                    { id: "short", label: "Video ngắn 9:16" },
                    { id: "rendering", label: "Đang sản xuất" },
                    { id: "qa_review", label: "Chờ duyệt QA" },
                    { id: "approved", label: "Đã chốt / Đã đăng" },
                  ] as { id: QuickFilter; label: string }[]
                ).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setQuickFilter(f.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                      quickFilter === f.id
                        ? "bg-zinc-900 text-white"
                        : "text-zinc-600 hover:bg-white/60 hover:text-zinc-900"
                    }`}
                  >
                    <span>{f.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM: SUPABASE + CPU SETTINGS */}
        <div className="mt-auto space-y-3 border-t border-[#E6E3DC] p-4">
          <button
            onClick={() => {
              setCfgUrl(sbInfo.url || "");
              setCfgMsg(null);
              setCfgModal(true);
            }}
            className="flex w-full items-center justify-between rounded-xl border border-[#E2DFD7] bg-white px-3.5 py-3 text-left transition hover:border-zinc-400"
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  source === "supabase" ? "bg-emerald-500" : "bg-amber-400"
                }`}
              />
              <div>
                <div className="text-sm font-semibold text-zinc-900">
                  {source === "supabase" ? "Supabase Live" : "Kết nối Supabase"}
                </div>
                <div className="text-xs text-zinc-500">
                  {source === "supabase" ? "Đồng bộ DB tự động" : "Đang lưu tạm Local"}
                </div>
              </div>
            </div>
            <Settings className="h-4 w-4 text-zinc-400" />
          </button>

          <button
            onClick={() => setPublishModal({ open: true, tab: "config", episodeId: null })}
            className="flex w-full items-center justify-between rounded-xl border border-[#E2DFD7] bg-white px-3.5 py-2.5 text-left transition hover:border-zinc-400"
          >
            <div className="flex items-center gap-2.5">
              <Send className="h-4 w-4 text-rose-600" />
              <div>
                <div className="text-sm font-semibold text-zinc-900">Kết nối YT / FB / TikTok</div>
                <div className="text-xs text-zinc-500">OAuth &amp; Page Token {ALL_CHANNELS.length} kênh</div>
              </div>
            </div>
            <Settings className="h-4 w-4 text-zinc-400" />
          </button>

          <div className="flex items-center justify-between rounded-xl bg-white/70 px-3.5 py-2.5 text-sm">
            <span className="font-medium text-zinc-600">Luồng CPU render</span>
            <select
              value={concurrency}
              onChange={(e) => setConcurrency(Number(e.target.value))}
              className="cursor-pointer rounded-md bg-transparent font-semibold text-zinc-900 outline-none"
            >
              <option value={4}>4 luồng</option>
              <option value={6}>6 luồng</option>
              <option value={8}>8 luồng</option>
              <option value={12}>12 luồng</option>
            </select>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 px-5 py-7 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-5xl space-y-6">
          {/* CHANNEL HEADER + CLEAN METRICS */}
          <header className="flex flex-col justify-between gap-4 border-b border-[#E6E3DC] pb-6 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <span
                  className={`rounded-md px-2 py-0.5 ${
                    workspace === "production"
                      ? "bg-[#1F6F78]/10 text-[#1F6F78]"
                      : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {workspace === "production" ? "Xưởng Sản Xuất" : "Quản Lý Đăng Video"}
                </span>
                <span className="font-medium normal-case tracking-normal text-zinc-500">
                  {currentChannelMeta.lang} · {currentChannelMeta.subtitle}
                </span>
              </div>
              <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-zinc-950">
                {currentChannelMeta.name}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <div>
                <div className="text-xs font-medium text-zinc-500">Tổng số tập</div>
                <div className="tabular-nums text-2xl font-bold text-zinc-900">
                  {currentStats.total}
                </div>
              </div>
              <div className="h-8 w-px bg-[#E6E3DC]" />
              <div>
                <div className="text-xs font-medium text-zinc-500">Có kịch bản</div>
                <div className="tabular-nums text-2xl font-bold text-indigo-700">
                  {currentStats.scripted}
                </div>
              </div>
              <div className="h-8 w-px bg-[#E6E3DC]" />
              <div>
                <div className="text-xs font-medium text-zinc-500">Đang sản xuất</div>
                <div className="tabular-nums text-2xl font-bold text-orange-600">
                  {currentStats.rendering}
                </div>
              </div>
              <div className="h-8 w-px bg-[#E6E3DC]" />
              <div>
                <div className="text-xs font-medium text-zinc-500">Đã xuất video</div>
                <div className="tabular-nums text-2xl font-bold text-emerald-700">
                  {currentStats.done}
                </div>
              </div>
            </div>
          </header>

          {workspace === "publishing" ? (
            <PublishingHub
              channel={channel}
              channelName={currentChannelMeta.name}
              episodes={episodes}
              onOpenPublish={(epId) =>
                setPublishModal({ open: true, tab: "publish", episodeId: epId })
              }
              onOpenConfig={() =>
                setPublishModal({ open: true, tab: "config", episodeId: null })
              }
              onOpenFolder={(slug) => void openFolder(slug)}
              onNotify={notify}
            />
          ) : (
            <>
          {/* LIVE RENDER MONITOR — AUTO-HIDES WHEN ALL RENDERS COMPLETE */}
          {visibleJobs.length > 0 && (
            <section className="rounded-2xl border border-[#E6E3DC] bg-white p-5 shadow-xs">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Terminal className="h-5 w-5 text-[#1F6F78]" />
                  <h2 className="text-base font-bold text-zinc-900">
                    Tiến trình Render Audio + Remotion
                  </h2>
                  {activeJobs.length > 0 && (
                    <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-800">
                      {activeJobs.length} đang chạy
                    </span>
                  )}
                  {failedJobs.length > 0 && (
                    <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                      {failedJobs.length} lỗi · Đã trả về Sẵn sàng render
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {failedJobs.length > 0 && (
                    <button
                      onClick={() => void dismissJob("failed")}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                    >
                      <X className="h-3.5 w-3.5" />
                      Đóng thông báo lỗi
                    </button>
                  )}
                  <button
                    onClick={() => void fetchState()}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Làm mới
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {visibleJobs.slice(0, 8).map((job) => {
                  const isOpen = expandedJobId === job.id || job.status === "running";
                  return (
                    <div
                      key={job.id}
                      className={`rounded-xl border p-4 ${
                        job.status === "failed"
                          ? "border-rose-200 bg-rose-50/40"
                          : "border-zinc-200 bg-[#FAF9F6]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          {job.status === "running" && (
                            <Loader2 className="h-4 w-4 animate-spin text-orange-600" />
                          )}
                          {job.status === "failed" && (
                            <AlertCircle className="h-4 w-4 text-rose-600" />
                          )}
                          <span className="font-mono text-sm font-semibold text-[#1F6F78]">
                            {job.episodeId}
                          </span>
                          <span className="text-[15px] font-semibold text-zinc-900">
                            {job.title}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-sm font-medium ${
                              job.status === "failed" ? "text-rose-700" : "text-zinc-600"
                            }`}
                          >
                            {job.stage} · <strong className="tabular-nums">{job.progressPct}%</strong>
                          </span>
                          <button
                            onClick={() => setExpandedJobId(isOpen ? null : job.id)}
                            className="rounded-lg border border-zinc-300 bg-white px-3 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                          >
                            {isOpen ? "Ẩn log" : "Xem log"}
                          </button>
                          {(job.status === "running" || job.status === "queued") && (
                            <button
                              onClick={() => void cancelJob(job.id)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                            >
                              <Square className="h-3 w-3" />
                              Dừng
                            </button>
                          )}
                          {job.status === "failed" && (
                            <>
                              <button
                                onClick={() => void startRender([job.episodeId], job.mode)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1F6F78] px-3 py-1 text-xs font-semibold text-white hover:bg-[#195a62]"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Thử lại
                              </button>
                              <button
                                onClick={() => void dismissJob(job.id)}
                                aria-label="Đóng thông báo lỗi"
                                className="inline-flex items-center justify-center rounded-lg border border-zinc-300 bg-white p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-200">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            job.status === "failed" ? "bg-rose-500" : "bg-[#1F6F78]"
                          }`}
                          style={{ width: `${job.progressPct}%` }}
                        />
                      </div>

                      {isOpen && (
                        <pre className="mt-3 max-h-48 overflow-y-auto rounded-lg bg-zinc-900 p-3.5 font-mono text-xs leading-relaxed text-zinc-200">
                          {job.logs.slice(-30).join("\n")}
                        </pre>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* SEARCH & BATCH ACTION BAR */}
          <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã tập, tiêu đề hoặc chủ đề..."
                className="h-11 w-full rounded-xl border border-[#E2DFD7] bg-white pl-10 pr-4 text-[15px] text-zinc-900 placeholder:text-zinc-400 shadow-2xs outline-none transition focus:border-[#1F6F78] focus:ring-2 focus:ring-[#1F6F78]/15"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={selectUnrenderedInChannel}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E2DFD7] bg-white px-4 text-sm font-semibold text-zinc-700 shadow-2xs transition hover:bg-zinc-50"
              >
                <Layers className="h-4 w-4 text-zinc-500" />
                Chọn tập mới chưa render
              </button>

              {selectedIds.size > 0 && (
                <>
                  <button
                    onClick={() => void startRender(Array.from(selectedIds), "stills_qa")}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
                  >
                    <ImageIcon className="h-4 w-4" />
                    Xem trước Stills ({selectedIds.size})
                  </button>
                  <button
                    onClick={() =>
                      void startRender(Array.from(selectedIds), "full_pipeline")
                    }
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1F6F78] px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#195a62]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Render hàng loạt ({selectedIds.size} tập)
                  </button>
                </>
              )}
            </div>
          </section>

          {/* AIRY EPISODE LIST (SPACIOUS CARD ROWS — ZERO CRAMPED TABLES) */}
          <section className="space-y-3">
            {loading ? (
              <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#E6E3DC] bg-white p-14 text-base text-zinc-500">
                <Loader2 className="h-5 w-5 animate-spin" />
                Đang tải lộ trình nội dung...
              </div>
            ) : filteredEpisodes.length === 0 ? (
              <div className="rounded-2xl border border-[#E6E3DC] bg-white p-14 text-center text-base text-zinc-500">
                Không có tập nào phù hợp với bộ lọc hiện tại.
              </div>
            ) : (
              filteredEpisodes.map((ep) => {
                const hasScript = Boolean(ep.localScriptPath);
                const isChecked = selectedIds.has(ep.id);
                const stMeta = STATUS_META[ep.status] || STATUS_META.idea;
                const isRendering = ep.status === "rendering";

                return (
                  <article
                    key={ep.id}
                    className={`rounded-2xl border bg-white p-5 transition ${
                      isRendering
                        ? "border-orange-300 bg-orange-50/30 shadow-xs"
                        : isChecked
                          ? "border-[#1F6F78] ring-2 ring-[#1F6F78]/15"
                          : "border-[#E6E3DC] hover:border-[#D2CEC3] hover:shadow-xs"
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                      {/* Left Info */}
                      <div className="flex items-start gap-4">
                        <button
                          type="button"
                          disabled={!hasScript}
                          onClick={() => toggleSelect(ep.id)}
                          aria-label={`Chọn ${ep.id}`}
                          className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                            !hasScript
                              ? "cursor-not-allowed border-zinc-200 bg-zinc-100 opacity-50"
                              : isChecked
                                ? "border-[#1F6F78] bg-[#1F6F78] text-white"
                                : "border-zinc-300 bg-white hover:border-[#1F6F78]"
                          }`}
                        >
                          {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </button>

                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold text-zinc-800">
                              {ep.id}
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                                ep.format === "longform"
                                  ? "bg-teal-50 text-teal-800"
                                  : "bg-zinc-100 text-zinc-700"
                              }`}
                            >
                              {ep.format === "longform" ? "Video dài 16:9" : "Short 9:16"}
                            </span>
                            {hasScript && (
                              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                                Có kịch bản .md
                              </span>
                            )}
                            {ep.hasRenderedMp4 && (
                              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                                Đã xuất MP4
                              </span>
                            )}
                          </div>

                          <h3 className="text-[17px] font-semibold leading-snug text-zinc-950">
                            {ep.title}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-500">
                            {ep.research_pack_id && (
                              <span className="font-mono text-xs text-zinc-600">
                                {ep.research_pack_id}
                              </span>
                            )}
                            {ep.pillar && <span>{ep.pillar}</span>}
                            {ep.parent_episode_id && (
                              <span>Cắt từ {ep.parent_episode_id}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Controls */}
                      <div className="flex flex-wrap items-center gap-2.5 pl-9 lg:shrink-0 lg:pl-0">
                        {/* Status Dropdown */}
                        <div className="relative">
                          <select
                            value={ep.status}
                            onChange={(e) =>
                              void changeStatus(ep.id, e.target.value as EpisodeStatus)
                            }
                            className={`h-10 cursor-pointer rounded-xl border px-3 text-sm font-semibold outline-none transition ${stMeta.pill}`}
                          >
                            {ALL_STATUSES.map((st) => (
                              <option
                                key={st}
                                value={st}
                                className="bg-white text-zinc-900"
                              >
                                {STATUS_META[st].label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {hasScript ? (
                          <>
                            <button
                              onClick={() => void openScriptEditor(ep)}
                              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
                            >
                              <FileText className="h-4 w-4 text-zinc-500" />
                              Kịch bản
                            </button>

                            <button
                              onClick={() => void startRender([ep.id], "stills_qa")}
                              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
                              title="Xem trước ảnh bìa + 3 khung hình (~20 giây)"
                            >
                              <ImageIcon className="h-4 w-4 text-zinc-500" />
                              Stills
                            </button>

                            <button
                              onClick={() =>
                                void startRender(
                                  [ep.id],
                                  ep.format === "short" ? "short_only" : "full_pipeline"
                                )
                              }
                              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1F6F78] px-4 text-sm font-semibold text-white shadow-2xs transition hover:bg-[#195a62]"
                            >
                              <Play className="h-4 w-4 fill-current" />
                              Render Audio + Video
                            </button>

                            {ep.hasRenderedMp4 && ep.localSlug && (
                              <>
                                {ep.drive_folder_url && (
                                  <a
                                    href={ep.drive_folder_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 text-sm font-semibold text-sky-800 transition hover:bg-sky-100"
                                    title="Mở thư mục thành phẩm trên Google Drive"
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                    Drive
                                  </a>
                                )}
                                <button
                                  onClick={() => void openFolder(ep.localSlug!)}
                                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
                                  title="Mở thư mục thành phẩm trong Windows Explorer"
                                >
                                  <FolderOpen className="h-4 w-4" />
                                  Mở file
                                </button>
                                <button
                                  onClick={() =>
                                    setPublishModal({ open: true, tab: "publish", episodeId: ep.id })
                                  }
                                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-sm font-semibold text-rose-800 transition hover:bg-rose-100"
                                  title="Đăng hoặc lên lịch lên YouTube & Facebook Reels"
                                >
                                  <Send className="h-4 w-4" />
                                  Đăng YT/FB
                                </button>
                              </>
                            )}
                          </>
                        ) : (
                          <button
                            onClick={() => void changeStatus(ep.id, "rendering")}
                            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-4 text-sm font-semibold text-orange-800 transition hover:bg-orange-100"
                          >
                            <Play className="h-3.5 w-3.5" />
                            Bắt đầu làm
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </section>
            </>
          )}
        </div>
      </main>

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md rounded-xl bg-zinc-900 px-5 py-3.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* SCRIPT EDITOR MODAL */}
      {editorState.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-5 backdrop-blur-[2px]">
          <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#E6E3DC] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6E3DC] px-6 py-4">
              <div>
                <h3 className="text-lg font-bold text-zinc-950">
                  {editorState.episodeId} · {editorState.title}
                </h3>
                <p className="mt-0.5 font-mono text-xs text-zinc-500">
                  {editorState.path}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => void saveScript()}
                  disabled={editorState.saving}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1F6F78] px-5 text-sm font-semibold text-white transition hover:bg-[#195a62]"
                >
                  <Save className="h-4 w-4" />
                  {editorState.saving ? "Đang lưu..." : "Lưu kịch bản"}
                </button>
                <button
                  onClick={() => setEditorState((s) => ({ ...s, open: false }))}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <textarea
              value={editorState.content}
              onChange={(e) =>
                setEditorState((s) => ({ ...s, content: e.target.value }))
              }
              className="flex-1 resize-none bg-[#FAF9F6] p-6 font-mono text-sm leading-relaxed text-zinc-900 outline-none"
            />
          </div>
        </div>
      )}

      {/* SUPABASE SETTINGS MODAL */}
      {cfgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-5 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl border border-[#E6E3DC] bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2.5 text-lg font-bold text-zinc-950">
                <Database className="h-5 w-5 text-[#1F6F78]" />
                Kết nối Supabase Database
              </h3>
              <button
                onClick={() => setCfgModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-5 text-sm leading-relaxed text-zinc-600">
              Dán thông tin dự án từ Supabase (Project Settings → API). Cấu hình lưu
              cục bộ tại <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs">apps/dashboard/.env.local</code>{" "}
              (không bao giờ đẩy lên GitHub). Trước khi nối lần đầu, hãy chạy 1 lần file{" "}
              <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs">supabase/DEPLOY_ALL_ONE_SHOT.sql</code>.
            </p>

            <div className="space-y-4 text-sm">
              <div>
                <label className="mb-1.5 block font-semibold text-zinc-800">
                  Supabase Project URL
                </label>
                <input
                  value={cfgUrl}
                  onChange={(e) => setCfgUrl(e.target.value)}
                  placeholder="https://xxxxxxxxxxxx.supabase.co"
                  className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 font-mono text-sm outline-none focus:border-[#1F6F78]"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-semibold text-zinc-800">
                  Anon Public Key
                </label>
                <input
                  type="password"
                  value={cfgAnon}
                  onChange={(e) => setCfgAnon(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                  className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 font-mono text-sm outline-none focus:border-[#1F6F78]"
                />
              </div>
              <div>
                <label className="mb-1.5 block font-semibold text-zinc-800">
                  Service Role Key (tùy chọn — khuyên dùng cho máy local)
                </label>
                <input
                  type="password"
                  value={cfgService}
                  onChange={(e) => setCfgService(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                  className="h-11 w-full rounded-xl border border-zinc-300 px-3.5 font-mono text-sm outline-none focus:border-[#1F6F78]"
                />
              </div>
            </div>

            {cfgMsg && (
              <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm font-medium text-zinc-800">
                {cfgMsg}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                onClick={() => setCfgModal(false)}
                className="h-10 rounded-xl border border-zinc-300 px-4 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Đóng
              </button>
              <button
                onClick={() => void saveSupabaseSettings()}
                disabled={cfgSaving}
                className="h-10 rounded-xl bg-[#1F6F78] px-5 text-sm font-semibold text-white transition hover:bg-[#195a62]"
              >
                {cfgSaving ? "Đang kiểm tra..." : "Lưu & Kết nối"}
              </button>
            </div>
          </div>
        </div>
      )}

      <PublishModal
        open={publishModal.open}
        initialTab={publishModal.tab}
        episodeId={publishModal.episodeId}
        channel={channel}
        onClose={() => setPublishModal((cur) => ({ ...cur, open: false }))}
        onPublished={() => {
          notify("Đã đăng / lên lịch thành công & cập nhật trạng thái!");
          void fetchState();
        }}
      />
    </div>
  );
};
