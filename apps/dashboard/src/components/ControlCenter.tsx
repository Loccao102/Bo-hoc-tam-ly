"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Cloud,
  Cpu,
  Database,
  ExternalLink,
  FolderKanban,
  GitBranch,
  Layers,
  ListChecks,
  ShieldCheck,
} from "lucide-react";
import backlogSeed from "@/data/backlog.json";
import {
  DRIVE_ROOT_URL,
  GITHUB_REPO_URL,
  getSupabase,
  isSupabaseConfigured,
} from "@/lib/supabase";
import {
  Episode,
  EpisodeStatus,
  JobType,
  QaReport,
  RenderJob,
  ResearchPack,
  WorkerMachine,
} from "@/lib/types";
import { BacklogTable } from "./BacklogTable";
import { FleetMonitor } from "./FleetMonitor";
import { QaReviewRoom } from "./QaReviewRoom";
import { ResearchPacksView } from "./ResearchPacksView";

type TabId = "fleet" | "backlog" | "qa" | "research";

const DEMO_MACHINES: WorkerMachine[] = [
  {
    id: "pc-main-12core",
    name: "PC-Main (Workstation 12-Core)",
    hostname: "DESKTOP-MAIN",
    os: "Windows 11",
    cpu_cores: 12,
    ram_gb: 32,
    capabilities: ["remotion", "vieneu_vi", "kokoro_en", "ffmpeg", "gdrive"],
    status: "online",
    current_job_id: null,
    current_episode_id: null,
    current_stage: "idle",
    current_progress: 0,
    git_sha: "main",
    last_heartbeat_at: new Date().toISOString(),
  },
];

export const ControlCenter: React.FC = () => {
  const [tab, setTab] = useState<TabId>("fleet");
  const [episodes, setEpisodes] = useState<Episode[]>(
    () => backlogSeed.episodes as unknown as Episode[]
  );
  const [packs, setPacks] = useState<ResearchPack[]>(
    () => backlogSeed.research_packs as unknown as ResearchPack[]
  );
  const [machines, setMachines] = useState<WorkerMachine[]>(
    isSupabaseConfigured ? [] : DEMO_MACHINES
  );
  const [jobs, setJobs] = useState<RenderJob[]>([]);
  const [qaReports, setQaReports] = useState<QaReport[]>([]);
  const [liveStatus, setLiveStatus] = useState<"live" | "demo" | "loading">(
    isSupabaseConfigured ? "loading" : "demo"
  );

  const loadFromSupabase = useCallback(async () => {
    const sb = getSupabase();
    if (!sb) return;
    try {
      const [epRes, rpRes, mRes, jRes, qRes] = await Promise.all([
        sb.from("episodes").select("*").order("id"),
        sb.from("research_packs").select("*").order("id"),
        sb.from("worker_machines").select("*").order("last_heartbeat_at", { ascending: false }),
        sb.from("render_jobs").select("*").order("created_at", { ascending: false }).limit(80),
        sb.from("qa_reports").select("*").order("created_at", { ascending: false }).limit(40),
      ]);
      if (epRes.data && epRes.data.length > 0) setEpisodes(epRes.data as Episode[]);
      if (rpRes.data && rpRes.data.length > 0) setPacks(rpRes.data as ResearchPack[]);
      if (mRes.data) setMachines(mRes.data as WorkerMachine[]);
      if (jRes.data) setJobs(jRes.data as RenderJob[]);
      if (qRes.data) setQaReports(qRes.data as QaReport[]);
      setLiveStatus("live");
    } catch {
      setLiveStatus("demo");
    }
  }, []);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    loadFromSupabase();

    const ch = sb
      .channel("media-factory-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "worker_machines" }, loadFromSupabase)
      .on("postgres_changes", { event: "*", schema: "public", table: "render_jobs" }, loadFromSupabase)
      .on("postgres_changes", { event: "*", schema: "public", table: "episodes" }, loadFromSupabase)
      .on("postgres_changes", { event: "*", schema: "public", table: "qa_reports" }, loadFromSupabase)
      .subscribe();

    const timer = setInterval(loadFromSupabase, 15000);
    return () => {
      clearInterval(timer);
      sb.removeChannel(ch);
    };
  }, [loadFromSupabase]);

  const episodesById = useMemo(() => {
    const map: Record<string, Episode> = {};
    for (const e of episodes) map[e.id] = e;
    return map;
  }, [episodes]);

  const handleEnqueue = async (ep: Episode, jobType: JobType, priority: number) => {
    const sb = getSupabase();
    const caps =
      ep.language === "en"
        ? ["remotion", "kokoro_en", "ffmpeg"]
        : ["remotion", "vieneu_vi", "ffmpeg"];

    if (sb) {
      await sb.from("render_jobs").insert({
        episode_id: ep.id,
        channel_id: ep.channel_id,
        job_type: jobType,
        priority,
        status: "queued",
        required_capabilities: caps,
        script_git_path: ep.script_git_path,
      });
      await sb.from("episodes").update({ status: "queued" }).eq("id", ep.id);
      await loadFromSupabase();
    } else {
      const localJob: RenderJob = {
        id: `local-${Date.now()}`,
        episode_id: ep.id,
        channel_id: ep.channel_id,
        job_type: jobType,
        priority,
        status: "queued",
        assigned_machine_id: null,
        stage: "queued",
        progress_pct: 0,
        eta_sec: null,
        log_tail: null,
        error_message: null,
        script_git_path: ep.script_git_path,
        created_at: new Date().toISOString(),
        started_at: null,
        finished_at: null,
      };
      setJobs((prev) => [localJob, ...prev]);
      setEpisodes((prev) =>
        prev.map((x) => (x.id === ep.id ? { ...x, status: "queued" } : x))
      );
    }
    setTab("fleet");
  };

  const handleStatusChange = async (episodeId: string, status: EpisodeStatus) => {
    setEpisodes((prev) =>
      prev.map((e) => (e.id === episodeId ? { ...e, status } : e))
    );
    const sb = getSupabase();
    if (sb) {
      await sb.from("episodes").update({ status }).eq("id", episodeId);
    }
  };

  const handleCancelJob = async (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: "cancelled" } : j))
    );
    const sb = getSupabase();
    if (sb) {
      await sb.from("render_jobs").update({ status: "cancelled" }).eq("id", jobId);
    }
  };

  const handleRetryJob = async (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId
          ? { ...j, status: "queued", stage: "queued", progress_pct: 0, error_message: null }
          : j
      )
    );
    const sb = getSupabase();
    if (sb) {
      await sb
        .from("render_jobs")
        .update({
          status: "queued",
          stage: "queued",
          progress_pct: 0,
          assigned_machine_id: null,
          error_message: null,
        })
        .eq("id", jobId);
    }
  };

  const handleBumpPriority = async (jobId: string) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, priority: 100 } : j))
    );
    const sb = getSupabase();
    if (sb) {
      await sb.from("render_jobs").update({ priority: 100 }).eq("id", jobId);
    }
  };

  const handleQaDecision = async (
    reportId: string,
    episodeId: string,
    decision: "approved" | "rejected",
    notes: string
  ) => {
    setQaReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, reviewer_decision: decision, reviewer_notes: notes }
          : r
      )
    );
    const nextStatus: EpisodeStatus = decision === "approved" ? "approved" : "scripted";
    await handleStatusChange(episodeId, nextStatus);
    const sb = getSupabase();
    if (sb) {
      await sb
        .from("qa_reports")
        .update({
          reviewer_decision: decision,
          reviewer_notes: notes,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", reportId);
    }
  };

  const onlineCount = machines.filter((m) => m.status !== "offline").length;
  const busyCount = machines.filter((m) => m.status === "busy").length;
  const queuedCount = jobs.filter((j) =>
    ["queued", "claimed", "running"].includes(j.status)
  ).length;
  const qaPendingCount = qaReports.filter((r) => r.reviewer_decision === "pending").length;
  const completedCount = episodes.filter((e) =>
    ["approved", "published"].includes(e.status)
  ).length;

  return (
    <div className="min-h-screen bg-[#0b0d12] text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b0d12]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 font-mono text-sm font-black text-slate-950 shadow-lg shadow-amber-500/20">
              MF
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold tracking-tight text-white sm:text-base">
                  MEDIA FACTORY · CONTROL CENTER
                </h1>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    liveStatus === "live"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      liveStatus === "live" ? "animate-pulse bg-emerald-400" : "bg-amber-400"
                    }`}
                  />
                  {liveStatus === "live" ? "Supabase Realtime" : "Local Seed Mode"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Loc Cao · Bò Học Tâm Lý · MindBull EN — Điều phối Render Đa máy
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              <GitBranch className="h-3.5 w-3.5 text-slate-400" /> GitHub Repo
            </a>
            <a
              href={DRIVE_ROOT_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              <Cloud className="h-3.5 w-3.5 text-emerald-400" /> Google Drive
              <ExternalLink className="h-3 w-3 text-slate-500" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {!isSupabaseConfigured && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/[0.07] px-4 py-3 text-xs text-amber-200">
            <div className="flex items-center gap-2.5">
              <Database className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                Đang chạy ở chế độ <strong>Local Seed (252 tập)</strong>. Để đồng bộ đa máy Realtime trên Vercel, chạy{" "}
                <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono">
                  supabase/migrations/001_media_factory.sql
                </code>{" "}
                +{" "}
                <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono">
                  seed_episodes.sql
                </code>{" "}
                và gắn biến môi trường{" "}
                <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono">
                  NEXT_PUBLIC_SUPABASE_URL
                </code>{" "}
                trên Vercel.
              </span>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <div className="rounded-2xl border border-white/10 bg-[#121620] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Máy Render Online</span>
              <Cpu className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-white tabular-nums">
              {onlineCount}
              <span className="ml-1.5 text-xs font-medium text-amber-300">
                ({busyCount} busy)
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#121620] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Hàng đợi Render</span>
              <Activity className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-white tabular-nums">
              {queuedCount}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#121620] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Chờ duyệt QA</span>
              <ShieldCheck className="h-4 w-4 text-purple-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-purple-300 tabular-nums">
              {qaPendingCount}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#121620] p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Đã chốt / Đã đăng</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-emerald-300 tabular-nums">
              {completedCount}
              <span className="ml-1 text-xs font-normal text-slate-400">
                / {episodes.length}
              </span>
            </div>
          </div>
          <div className="col-span-2 rounded-2xl border border-white/10 bg-[#121620] p-4 lg:col-span-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Research Packs</span>
              <Layers className="h-4 w-4 text-teal-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-extrabold text-teal-300 tabular-nums">
              {packs.length}
              <span className="ml-1 text-xs font-normal text-slate-400">VI↔EN</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {[
            { id: "fleet" as const, label: "Đội máy & Hàng đợi", icon: Cpu, count: queuedCount },
            { id: "backlog" as const, label: "Backlog 252 Tập", icon: FolderKanban, count: episodes.length },
            { id: "qa" as const, label: "Phòng duyệt QA", icon: ListChecks, count: qaPendingCount },
            { id: "research" as const, label: "Research Packs VI↔EN", icon: Layers, count: packs.length },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-white text-slate-950 shadow-sm"
                    : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    active ? "bg-slate-900 text-white" : "bg-black/40 text-slate-300"
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Active View */}
        {tab === "fleet" && (
          <FleetMonitor
            machines={machines}
            jobs={jobs}
            episodesById={episodesById}
            onCancelJob={handleCancelJob}
            onRetryJob={handleRetryJob}
            onBumpPriority={handleBumpPriority}
          />
        )}
        {tab === "backlog" && (
          <BacklogTable
            episodes={episodes}
            onEnqueue={handleEnqueue}
            onStatusChange={handleStatusChange}
          />
        )}
        {tab === "qa" && (
          <QaReviewRoom
            reports={qaReports}
            episodesById={episodesById}
            onDecision={handleQaDecision}
          />
        )}
        {tab === "research" && (
          <ResearchPacksView packs={packs} episodes={episodes} />
        )}
      </main>
    </div>
  );
};
