"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Database,
  FileCode2,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  Save,
  Search,
  Settings,
  Square,
  Terminal,
  X,
} from "lucide-react";
import type { LocalEpisodeEnriched, LocalJob } from "@/lib/localRunner";
import type { ChannelId, EpisodeStatus, JobType } from "@/lib/types";

const CHANNELS: {
  id: ChannelId;
  name: string;
  tag: string;
  desc: string;
  accent: string;
  activeBg: string;
}[] = [
  {
    id: "bhtl",
    name: "Bò Học Tâm Lý",
    tag: "VI · 16:9 + 9:16",
    desc: "Kênh tiếng Việt · Giọng Giáo sư VieNeu + Paper Zine 1C",
    accent: "text-amber-700 border-amber-400",
    activeBg: "bg-amber-50 border-amber-500 shadow-sm",
  },
  {
    id: "mindbull",
    name: "MindBull EN",
    tag: "EN · 16:9 + 9:16",
    desc: "Kênh tiếng Anh · Kokoro-82M British Professor + Calm Piano",
    accent: "text-teal-700 border-teal-400",
    activeBg: "bg-teal-50 border-teal-600 shadow-sm",
  },
  {
    id: "loccao",
    name: "Loc Cao",
    tag: "VI · Shorts 9:16",
    desc: "Series Vô Dụng 2030 · Podcast Motion dọc 9:16",
    accent: "text-violet-700 border-violet-400",
    activeBg: "bg-violet-50 border-violet-600 shadow-sm",
  },
];

const STATUS_META: Record<EpisodeStatus, { label: string; cls: string }> = {
  idea: { label: "Ý tưởng", cls: "bg-stone-100 text-stone-700 border-stone-300" },
  duplicate_blocked: { label: "Chặn trùng", cls: "bg-rose-100 text-rose-700 border-rose-300" },
  researched: { label: "Đã nghiên cứu", cls: "bg-sky-100 text-sky-800 border-sky-300" },
  scripted: { label: "Có kịch bản", cls: "bg-indigo-100 text-indigo-800 border-indigo-300" },
  queued: { label: "Chờ render", cls: "bg-amber-100 text-amber-800 border-amber-300" },
  rendering: { label: "Đang sản xuất", cls: "bg-orange-500 text-white border-orange-600" },
  qa_review: { label: "Chờ duyệt QA", cls: "bg-emerald-100 text-emerald-800 border-emerald-400" },
  approved: { label: "Đã chốt tập", cls: "bg-emerald-600 text-white border-emerald-700" },
  published: { label: "Đã đăng", cls: "bg-slate-800 text-white border-slate-900" },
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
  const [channel, setChannel] = useState<ChannelId>("bhtl");
  const [formatFilter, setFormatFilter] = useState<"all" | "longform" | "short">("all");
  const [readyOnly, setReadyOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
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

  // Script Editor Modal
  const [editorState, setEditorState] = useState<{
    open: boolean;
    episodeId: string;
    path: string;
    content: string;
    saving: boolean;
  }>({ open: false, episodeId: "", path: "", content: "", saving: false });

  // Supabase Settings Modal
  const [cfgModal, setCfgModal] = useState(false);
  const [cfgUrl, setCfgUrl] = useState("");
  const [cfgAnon, setCfgAnon] = useState("");
  const [cfgService, setCfgService] = useState("");
  const [cfgSaving, setCfgSaving] = useState(false);
  const [cfgMsg, setCfgMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 4500);
  };

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch("/api/local/state", { cache: "no-store" });
      if (!res.ok) return;
      const data: ApiStateResponse = await res.json();
      setEpisodes(data.episodes || []);
      setJobs(data.jobs || []);
      setSource(data.source);
      setSbInfo(data.supabase);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchState();
    const timer = setInterval(fetchState, 2500);
    return () => clearInterval(timer);
  }, [fetchState]);

  const channelCounts = useMemo(() => {
    const out: Record<ChannelId, { total: number; scripted: number; rendering: number; done: number }> = {
      bhtl: { total: 0, scripted: 0, rendering: 0, done: 0 },
      mindbull: { total: 0, scripted: 0, rendering: 0, done: 0 },
      loccao: { total: 0, scripted: 0, rendering: 0, done: 0 },
    };
    for (const e of episodes) {
      const c = out[e.channel_id];
      if (!c) continue;
      c.total++;
      if (e.localScriptPath) c.scripted++;
      if (e.status === "rendering" || e.status === "queued") c.rendering++;
      if (e.hasRenderedMp4 || e.status === "qa_review" || e.status === "approved" || e.status === "published") c.done++;
    }
    return out;
  }, [episodes]);

  const filteredEpisodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return episodes
      .filter((e) => e.channel_id === channel)
      .filter((e) => (formatFilter === "all" ? true : e.format === formatFilter))
      .filter((e) => (readyOnly ? Boolean(e.localScriptPath) : true))
      .filter((e) => (statusFilter === "all" ? true : e.status === statusFilter))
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
        // Put episodes with local .md scripts & active rendering right at the top!
        const score = (x: LocalEpisodeEnriched) =>
          (x.status === "rendering" ? 100 : 0) +
          (x.localScriptPath ? 50 : 0) +
          (x.format === "longform" ? 10 : 0);
        const diff = score(b) - score(a);
        return diff !== 0 ? diff : a.id.localeCompare(b.id);
      });
  }, [episodes, channel, formatFilter, readyOnly, statusFilter, search]);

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
        `Đã chuyển ${qCount} tập sang "Đang sản xuất" & đưa vào hàng đợi ${mode}!` +
          (sCount ? ` (Bỏ qua ${sCount} tập chưa có kịch bản .md)` : "")
      );
      setSelectedIds(new Set());
    } else if (sCount > 0) {
      notify(`Không thể render: ${data.skipped[0].reason}`);
    }
    await fetchState();
  };

  const changeStatus = async (episodeId: string, status: EpisodeStatus) => {
    setEpisodes((prev) => prev.map((e) => (e.id === episodeId ? { ...e, status } : e)));
    const res = await fetch("/api/local/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ episodeId, status }),
    });
    const data = await res.json();
    notify(
      `${episodeId} → ${STATUS_META[status].label}` +
        (data.supabaseSynced ? " (Đã đồng bộ Supabase)" : " (Lưu Local)")
    );
  };

  const cancelJob = async (jobId: string) => {
    await fetch(`/api/local/render?jobId=${encodeURIComponent(jobId)}`, { method: "DELETE" });
    notify("Đã dừng lệnh render & trả tập về trạng thái Có kịch bản.");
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
      notify(d.error || "Chưa có thư mục xuất");
    }
  };

  const openScriptEditor = async (ep: LocalEpisodeEnriched) => {
    if (!ep.localScriptPath) return;
    const res = await fetch(`/api/local/script?path=${encodeURIComponent(ep.localScriptPath)}`);
    if (!res.ok) {
      notify("Không đọc được file kịch bản .md");
      return;
    }
    const data = await res.json();
    setEditorState({
      open: true,
      episodeId: ep.id,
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
      body: JSON.stringify({ path: editorState.path, content: editorState.content }),
    });
    setEditorState((s) => ({ ...s, saving: false }));
    if (res.ok) {
      notify(`Đã lưu kịch bản ${editorState.episodeId}!`);
      setEditorState((s) => ({ ...s, open: false }));
    } else {
      notify("Lỗi khi lưu file kịch bản!");
    }
  };

  const saveSupabaseSettings = async () => {
    setCfgSaving(true);
    setCfgMsg(null);
    const res = await fetch("/api/local/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: cfgUrl, anonKey: cfgAnon, serviceRoleKey: cfgService }),
    });
    const data = await res.json();
    setCfgSaving(false);
    if (!res.ok) {
      setCfgMsg(`Lỗi: ${data.error}`);
      return;
    }
    if (data.connected) {
      setCfgMsg(`Kết nối Supabase thành công! Đã đọc thấy ${data.episodeCount} tập trong bảng episodes.`);
      await fetchState();
    } else {
      setCfgMsg(data.warning || "Đã lưu cấu hình nhưng chưa đọc được bảng.");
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

  const selectAllReadyInChannel = () => {
    const ready = filteredEpisodes.filter((e) => Boolean(e.localScriptPath) && !e.hasRenderedMp4);
    if (ready.length === 0) {
      notify("Không có tập nào có kịch bản mới chưa render trong bộ lọc hiện tại.");
      return;
    }
    setSelectedIds(new Set(ready.map((e) => e.id)));
  };

  const activeJobs = jobs.filter((j) => j.status === "running" || j.status === "queued");

  return (
    <div className="min-h-screen bg-[#F6F0E4] text-[#1E1D1B]">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-30 border-b-2 border-[#1E1D1B] bg-[#FFFDF9]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1E1D1B] bg-[#3D8086] text-white shadow-[3px_3px_0_#1E1D1B]">
              <Film className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[#1E1D1B]">
                Media Factory · Local Studio GUI
              </h1>
              <p className="text-xs font-medium text-stone-600">
                Điều khiển 3 kênh theo Excel · Bấm nút Render Audio + Remotion · Đồng bộ Supabase
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Supabase Status Pill */}
            <button
              onClick={() => {
                setCfgUrl(sbInfo.url || "");
                setCfgMsg(null);
                setCfgModal(true);
              }}
              className={`inline-flex items-center gap-2 rounded-lg border-2 px-3 py-1.5 text-xs font-bold transition ${
                source === "supabase"
                  ? "border-emerald-700 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  : "border-amber-600 bg-amber-50 text-amber-900 hover:bg-amber-100"
              }`}
            >
              <Database className="h-3.5 w-3.5" />
              {source === "supabase" ? "Supabase Live" : "Chế độ Local · Cắm Supabase"}
              <Settings className="h-3.5 w-3.5 opacity-75" />
            </button>

            {/* Concurrency picker */}
            <label className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1E1D1B]/20 bg-white px-2.5 py-1.5 text-xs font-bold">
              <span>CPU:</span>
              <select
                value={concurrency}
                onChange={(e) => setConcurrency(Number(e.target.value))}
                className="bg-transparent font-extrabold text-[#3D8086] outline-none"
              >
                <option value={4}>4 luồng</option>
                <option value={6}>6 luồng</option>
                <option value={8}>8 luồng</option>
                <option value={12}>12 luồng</option>
              </select>
            </label>

            <button
              onClick={() => void fetchState()}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1E1D1B] bg-white px-3 py-1.5 text-xs font-bold shadow-[2px_2px_0_#1E1D1B] hover:bg-stone-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Làm mới
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md rounded-xl border-2 border-[#1E1D1B] bg-[#1E1D1B] px-4 py-3 text-sm font-bold text-[#FFFDF9] shadow-[5px_5px_0_#E9B236]">
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl space-y-5 px-5 py-6">
        {/* 3 CHANNEL TABS MATCHING EXCEL PLAN */}
        <section className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {CHANNELS.map((ch) => {
            const stats = channelCounts[ch.id];
            const active = channel === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => {
                  setChannel(ch.id);
                  setSelectedIds(new Set());
                }}
                className={`rounded-2xl border-2 p-4 text-left transition ${
                  active
                    ? `${ch.activeBg} shadow-[4px_4px_0_#1E1D1B]`
                    : "border-[#1E1D1B]/25 bg-[#FFFDF9] hover:border-[#1E1D1B]/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold text-[#1E1D1B]">{ch.name}</span>
                  <span className="rounded-md border border-[#1E1D1B]/30 bg-white px-2 py-0.5 text-[11px] font-bold">
                    {ch.tag}
                  </span>
                </div>
                <p className="mt-1 text-xs text-stone-600">{ch.desc}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="rounded bg-stone-200/80 px-2 py-0.5">{stats.total} tập</span>
                  <span className="rounded bg-indigo-100 px-2 py-0.5 text-indigo-800">
                    {stats.scripted} có kịch bản
                  </span>
                  {stats.rendering > 0 && (
                    <span className="rounded bg-orange-500 px-2 py-0.5 text-white">
                      {stats.rendering} đang SX
                    </span>
                  )}
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-800">
                    {stats.done} đã xuất
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        {/* LIVE RENDER QUEUE & TERMINAL MONITOR */}
        {jobs.length > 0 && (
          <section className="rounded-2xl border-2 border-[#1E1D1B] bg-[#FFFDF9] p-4 shadow-[4px_4px_0_#1E1D1B]">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[#D45243]" />
                <h2 className="text-sm font-extrabold uppercase tracking-wide">
                  Hàng đợi Render Remotion + Audio ({activeJobs.length} đang chạy / {jobs.length} gần nhất)
                </h2>
              </div>
              <span className="text-xs font-medium text-stone-500">
                Tự động cập nhật mỗi 2,5 giây
              </span>
            </div>

            <div className="space-y-2.5">
              {jobs.slice(0, 6).map((job) => {
                const isOpen = expandedJobId === job.id || job.status === "running";
                return (
                  <div
                    key={job.id}
                    className="rounded-xl border border-stone-300 bg-[#FAF5EA] p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {job.status === "running" && (
                          <Loader2 className="h-4 w-4 animate-spin text-orange-600" />
                        )}
                        {job.status === "done" && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        )}
                        <span className="font-mono text-xs font-extrabold text-[#3D8086]">
                          {job.episodeId}
                        </span>
                        <span className="text-sm font-bold">{job.title}</span>
                        <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-stone-700 border border-stone-300">
                          {job.mode}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-stone-700">
                          {job.stage} ({job.progressPct}%)
                        </span>
                        <button
                          onClick={() => setExpandedJobId(isOpen ? null : job.id)}
                          className="rounded border border-stone-400 bg-white px-2 py-0.5 text-[11px] font-bold hover:bg-stone-100"
                        >
                          {isOpen ? "Ẩn log" : "Xem log"}
                        </button>
                        {(job.status === "running" || job.status === "queued") && (
                          <button
                            onClick={() => void cancelJob(job.id)}
                            className="inline-flex items-center gap-1 rounded border border-rose-600 bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-rose-700"
                          >
                            <Square className="h-3 w-3" />
                            Dừng
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200">
                      <div
                        className={`h-full transition-all duration-500 ${
                          job.status === "failed"
                            ? "bg-rose-500"
                            : job.status === "done"
                              ? "bg-emerald-600"
                              : "bg-orange-500"
                        }`}
                        style={{ width: `${job.progressPct}%` }}
                      />
                    </div>

                    {isOpen && (
                      <pre className="mt-2.5 max-h-44 overflow-y-auto rounded-lg bg-[#1E1D1B] p-3 font-mono text-[11px] leading-relaxed text-stone-200">
                        {job.logs.slice(-30).join("\n")}
                      </pre>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* FILTER + BATCH ACTION TOOLBAR */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#1E1D1B] bg-[#FFFDF9] p-3.5 shadow-[3px_3px_0_#1E1D1B]">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-stone-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã tập, tiêu đề, chủ đề..."
                className="w-60 rounded-lg border-2 border-stone-300 bg-white py-1.5 pl-8 pr-3 text-xs font-medium outline-none focus:border-[#3D8086]"
              />
            </div>

            <div className="flex overflow-hidden rounded-lg border-2 border-stone-300 bg-white text-xs font-bold">
              {(["all", "longform", "short"] as const).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setFormatFilter(fmt)}
                  className={`px-3 py-1.5 transition ${
                    formatFilter === fmt ? "bg-[#1E1D1B] text-white" : "hover:bg-stone-100"
                  }`}
                >
                  {fmt === "all" ? "Tất cả" : fmt === "longform" ? "16:9 Dài" : "9:16 Short"}
                </button>
              ))}
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border-2 border-stone-300 bg-white px-2.5 py-1.5 text-xs font-bold outline-none"
            >
              <option value="all">Mọi trạng thái</option>
              {ALL_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {STATUS_META[st].label}
                </option>
              ))}
            </select>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-2 border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-900">
              <input
                type="checkbox"
                checked={readyOnly}
                onChange={(e) => setReadyOnly(e.target.checked)}
                className="accent-indigo-600"
              />
              Chỉ hiện tập có kịch bản .md
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={selectAllReadyInChannel}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-stone-400 bg-white px-3 py-1.5 text-xs font-bold hover:bg-stone-100"
            >
              <Layers className="h-3.5 w-3.5" />
              Chọn tập mới chưa render
            </button>

            {selectedIds.size > 0 && (
              <>
                <button
                  onClick={() => void startRender(Array.from(selectedIds), "stills_qa")}
                  className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1E1D1B] bg-[#E9B236] px-3 py-1.5 text-xs font-extrabold text-[#1E1D1B] shadow-[2px_2px_0_#1E1D1B] hover:brightness-95"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Stills QA ({selectedIds.size})
                </button>
                <button
                  onClick={() => void startRender(Array.from(selectedIds), "full_pipeline")}
                  className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1E1D1B] bg-[#D45243] px-3.5 py-1.5 text-xs font-extrabold text-white shadow-[2px_2px_0_#1E1D1B] hover:brightness-105"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Render hàng loạt ({selectedIds.size} tập)
                </button>
              </>
            )}
          </div>
        </section>

        {/* EPISODES TABLE */}
        <section className="overflow-hidden rounded-2xl border-2 border-[#1E1D1B] bg-[#FFFDF9] shadow-[4px_4px_0_#1E1D1B]">
          {loading ? (
            <div className="flex items-center justify-center gap-2 p-12 text-sm font-bold text-stone-600">
              <Loader2 className="h-5 w-5 animate-spin" />
              Đang tải lộ trình 252 tập...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-[#1E1D1B] bg-[#FAF3E4] text-xs font-extrabold uppercase text-stone-700">
                    <th className="w-10 px-3 py-3 text-center">Chọn</th>
                    <th className="px-3 py-3">Mã tập</th>
                    <th className="px-3 py-3">Tiêu đề & Tư liệu (theo Excel)</th>
                    <th className="px-3 py-3">Trạng thái DB</th>
                    <th className="px-3 py-3 text-right">Thao tác Studio (1-Click)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {filteredEpisodes.map((ep) => {
                    const hasScript = Boolean(ep.localScriptPath);
                    const isChecked = selectedIds.has(ep.id);
                    const stMeta = STATUS_META[ep.status] || STATUS_META.idea;
                    return (
                      <tr
                        key={ep.id}
                        className={`transition hover:bg-[#FAF5EA]/70 ${
                          ep.status === "rendering" ? "bg-orange-50/70" : ""
                        }`}
                      >
                        <td className="px-3 py-3 text-center">
                          <input
                            type="checkbox"
                            disabled={!hasScript}
                            checked={isChecked}
                            onChange={() => toggleSelect(ep.id)}
                            className="h-4 w-4 cursor-pointer accent-[#D45243] disabled:opacity-30"
                            title={hasScript ? "Chọn để render hàng loạt" : "Chưa có file kịch bản .md"}
                          />
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 align-top">
                          <div className="font-mono text-xs font-extrabold text-[#1E1D1B]">{ep.id}</div>
                          <div className="mt-1 flex flex-wrap gap-1">
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                                ep.format === "longform"
                                  ? "bg-[#3D8086] text-white"
                                  : "bg-stone-200 text-stone-800"
                              }`}
                            >
                              {ep.format === "longform" ? "16:9 DÀI" : "9:16 SHORT"}
                            </span>
                            {ep.hasRenderedMp4 && (
                              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                                ✓ ĐÃ XUẤT MP4
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="max-w-xl px-3 py-3 align-top">
                          <div className="font-bold leading-snug text-[#1E1D1B]">{ep.title}</div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-stone-600">
                            {ep.research_pack_id && (
                              <span className="rounded bg-amber-100/80 px-1.5 py-0.5 font-mono font-bold text-amber-900">
                                {ep.research_pack_id}
                              </span>
                            )}
                            {ep.pillar && <span>• {ep.pillar}</span>}
                            {ep.parent_episode_id && <span>• Cắt từ {ep.parent_episode_id}</span>}
                            {hasScript && (
                              <span className="font-mono text-indigo-700">• {ep.localScriptPath}</span>
                            )}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 align-top">
                          <select
                            value={ep.status}
                            onChange={(e) => void changeStatus(ep.id, e.target.value as EpisodeStatus)}
                            className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-extrabold outline-none ${stMeta.cls}`}
                          >
                            {ALL_STATUSES.map((st) => (
                              <option key={st} value={st} className="bg-white text-[#1E1D1B]">
                                {STATUS_META[st].label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right align-top">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            {hasScript ? (
                              <>
                                <button
                                  onClick={() => void openScriptEditor(ep)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-stone-400 bg-white px-2.5 py-1.5 text-xs font-bold hover:bg-stone-100"
                                  title="Xem / chỉnh sửa kịch bản .md"
                                >
                                  <FileCode2 className="h-3.5 w-3.5" />
                                  Kịch bản
                                </button>
                                <button
                                  onClick={() => void startRender([ep.id], "stills_qa")}
                                  className="inline-flex items-center gap-1 rounded-lg border border-amber-500 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
                                  title="Xem trước ảnh bìa + 3 khung hình (~20 giây)"
                                >
                                  <ImageIcon className="h-3.5 w-3.5" />
                                  Stills
                                </button>
                                <button
                                  onClick={() =>
                                    void startRender(
                                      [ep.id],
                                      ep.format === "short" ? "short_only" : "full_pipeline"
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border-2 border-[#1E1D1B] bg-[#3D8086] px-3 py-1.5 text-xs font-extrabold text-white shadow-[2px_2px_0_#1E1D1B] hover:brightness-110"
                                >
                                  <Play className="h-3.5 w-3.5 fill-current" />
                                  Render Audio + Remotion
                                </button>
                                {ep.hasRenderedMp4 && ep.localSlug && (
                                  <button
                                    onClick={() => void openFolder(ep.localSlug!)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-600 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                                    title="Mở thư mục thành phẩm trong Windows Explorer"
                                  >
                                    <FolderOpen className="h-3.5 w-3.5" />
                                    Mở file
                                  </button>
                                )}
                              </>
                            ) : (
                              <button
                                onClick={() => void changeStatus(ep.id, "rendering")}
                                className="inline-flex items-center gap-1 rounded-lg border border-orange-400 bg-orange-50 px-2.5 py-1.5 text-xs font-bold text-orange-900 hover:bg-orange-100"
                                title="Đánh dấu tập này đang được sản xuất trên DB"
                              >
                                <Play className="h-3 w-3" />
                                Bắt đầu làm
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filteredEpisodes.length === 0 && (
                <div className="p-10 text-center text-sm font-medium text-stone-500">
                  Không có tập nào khớp bộ lọc hiện tại.
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* SCRIPT EDITOR MODAL */}
      {editorState.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="flex h-[86vh] w-full max-w-5xl flex-col rounded-2xl border-2 border-[#1E1D1B] bg-[#FFFDF9] shadow-[8px_8px_0_#1E1D1B]">
            <div className="flex items-center justify-between border-b-2 border-[#1E1D1B] px-5 py-3.5">
              <div>
                <h3 className="text-base font-extrabold">
                  Chỉnh sửa kịch bản · {editorState.episodeId}
                </h3>
                <p className="font-mono text-xs text-stone-500">{editorState.path}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => void saveScript()}
                  disabled={editorState.saving}
                  className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#1E1D1B] bg-[#3D8086] px-4 py-1.5 text-xs font-extrabold text-white shadow-[2px_2px_0_#1E1D1B]"
                >
                  <Save className="h-3.5 w-3.5" />
                  {editorState.saving ? "Đang lưu..." : "Lưu kịch bản"}
                </button>
                <button
                  onClick={() => setEditorState((s) => ({ ...s, open: false }))}
                  className="rounded-lg border border-stone-400 p-1.5 hover:bg-stone-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <textarea
              value={editorState.content}
              onChange={(e) => setEditorState((s) => ({ ...s, content: e.target.value }))}
              className="flex-1 resize-none bg-[#FAF5EA] p-4 font-mono text-xs leading-relaxed text-[#1E1D1B] outline-none"
            />
          </div>
        </div>
      )}

      {/* SUPABASE SETTINGS MODAL */}
      {cfgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl border-2 border-[#1E1D1B] bg-[#FFFDF9] p-5 shadow-[8px_8px_0_#1E1D1B]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-extrabold">
                <Database className="h-4 w-4 text-[#3D8086]" />
                Kết nối Supabase Database
              </h3>
              <button
                onClick={() => setCfgModal(false)}
                className="rounded-lg border border-stone-300 p-1 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mb-4 text-xs leading-relaxed text-stone-600">
              Dán thông tin dự án Supabase (Project Settings → API). Sau khi lưu vào{" "}
              <code className="rounded bg-stone-200 px-1">apps/dashboard/.env.local</code>, mọi trạng
              thái <strong>Đang sản xuất / Chờ duyệt QA / Đã chốt</strong> và tiến độ render sẽ đồng
              bộ trực tiếp lên DB. Đừng quên chạy 1 lần file{" "}
              <code className="rounded bg-stone-200 px-1">supabase/DEPLOY_ALL_ONE_SHOT.sql</code> trong
              Supabase SQL Editor.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold">Supabase Project URL</label>
                <input
                  value={cfgUrl}
                  onChange={(e) => setCfgUrl(e.target.value)}
                  placeholder="https://xxxxxxxxxxxx.supabase.co"
                  className="w-full rounded-lg border-2 border-stone-300 px-3 py-2 font-mono outline-none focus:border-[#3D8086]"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Anon Public Key</label>
                <input
                  type="password"
                  value={cfgAnon}
                  onChange={(e) => setCfgAnon(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                  className="w-full rounded-lg border-2 border-stone-300 px-3 py-2 font-mono outline-none focus:border-[#3D8086]"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">
                  Service Role Key (khuyên dùng cho GUI Local để ghi thẳng vào bảng)
                </label>
                <input
                  type="password"
                  value={cfgService}
                  onChange={(e) => setCfgService(e.target.value)}
                  placeholder="Tùy chọn · eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                  className="w-full rounded-lg border-2 border-stone-300 px-3 py-2 font-mono outline-none focus:border-[#3D8086]"
                />
              </div>
            </div>

            {cfgMsg && (
              <div className="mt-3 rounded-lg border border-stone-300 bg-amber-50 p-2.5 text-xs font-bold text-stone-800">
                {cfgMsg}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setCfgModal(false)}
                className="rounded-lg border border-stone-400 px-4 py-2 text-xs font-bold hover:bg-stone-100"
              >
                Đóng
              </button>
              <button
                onClick={() => void saveSupabaseSettings()}
                disabled={cfgSaving}
                className="rounded-lg border-2 border-[#1E1D1B] bg-[#3D8086] px-4 py-2 text-xs font-extrabold text-white shadow-[2px_2px_0_#1E1D1B]"
              >
                {cfgSaving ? "Đang kiểm tra..." : "Lưu & Kiểm tra kết nối"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
