"use client";

import React, { useState } from "react";
import {
  Activity,
  Cpu,
  HardDrive,
  Play,
  RotateCcw,
  Terminal,
  Trash2,
  ArrowUpCircle,
  Copy,
  Check,
  Clock,
  AlertTriangle,
} from "lucide-react";
import {
  CHANNEL_META,
  Episode,
  PIPELINE_STAGES,
  RenderJob,
  WorkerMachine,
} from "@/lib/types";

function formatAgo(iso: string): string {
  const diff = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diff < 10) return "vừa xong";
  if (diff < 60) return `${diff}s trước`;
  if (diff < 3600) return `${Math.floor(diff / 60)}p trước`;
  return `${Math.floor(diff / 3600)}g trước`;
}

function formatEta(sec: number | null): string {
  if (!sec || sec <= 0) return "--";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}p ${String(s).padStart(2, "0")}s` : `${s}s`;
}

interface Props {
  machines: WorkerMachine[];
  jobs: RenderJob[];
  episodesById: Record<string, Episode>;
  onCancelJob: (jobId: string) => void;
  onRetryJob: (jobId: string) => void;
  onBumpPriority: (jobId: string) => void;
}

export const FleetMonitor: React.FC<Props> = ({
  machines,
  jobs,
  episodesById,
  onCancelJob,
  onRetryJob,
  onBumpPriority,
}) => {
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [expandedLogJobId, setExpandedLogJobId] = useState<string | null>(null);

  const workerCmd =
    "python worker/media_worker.py --machine-name PC-Main --concurrency 10";

  const copyCmd = () => {
    navigator.clipboard.writeText(workerCmd);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 1800);
  };

  const activeJobs = jobs.filter((j) =>
    ["queued", "claimed", "running"].includes(j.status)
  );
  const recentJobs = jobs
    .filter((j) => ["done", "failed", "qa_failed", "cancelled"].includes(j.status))
    .slice(0, 12);

  return (
    <div className="space-y-6">
      {/* Multi-Machine Worker Fleet */}
      <section className="rounded-2xl border border-white/10 bg-[#121620] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Cpu className="h-4 w-4 text-emerald-400" />
              Đội máy Render Đa máy (Live Fleet)
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Mọi máy chạy worker tự khóa job nguyên tử (SKIP LOCKED) — không bao giờ render trùng tập.
            </p>
          </div>
          <button
            onClick={copyCmd}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
          >
            {copiedCmd ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-400" />
            )}
            {copiedCmd ? "Đã copy lệnh chạy Worker!" : "Copy lệnh bật Worker máy mới"}
          </button>
        </div>

        {machines.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-black/20 p-6 text-center">
            <HardDrive className="mx-auto mb-2 h-7 w-7 text-slate-500" />
            <p className="text-sm font-medium text-slate-300">
              Chưa có máy worker nào đang trực tuyến
            </p>
            <p className="mt-1 font-mono text-xs text-slate-400">{workerCmd}</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {machines.map((m) => {
              const job = jobs.find((j) => j.id === m.current_job_id);
              const ep = m.current_episode_id
                ? episodesById[m.current_episode_id]
                : undefined;
              const isBusy = m.status === "busy";
              const isOffline = m.status === "offline";
              const stageIdx = PIPELINE_STAGES.findIndex(
                (s) => s.key === (job?.stage || m.current_stage)
              );

              return (
                <div
                  key={m.id}
                  className={`rounded-xl border p-4 transition ${
                    isBusy
                      ? "border-amber-500/40 bg-amber-500/[0.04]"
                      : isOffline
                      ? "border-white/5 bg-black/25 opacity-65"
                      : "border-emerald-500/30 bg-emerald-500/[0.03]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            isBusy
                              ? "animate-pulse bg-amber-400"
                              : isOffline
                              ? "bg-slate-600"
                              : "bg-emerald-400"
                          }`}
                        />
                        <h3 className="text-sm font-bold text-white">{m.name}</h3>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-slate-400">
                        {m.os || "Windows"} · {m.cpu_cores || "?"} cores ·{" "}
                        {m.ram_gb ? `${m.ram_gb} GB` : "?"}
                        {m.git_sha ? ` · @${m.git_sha.slice(0, 7)}` : ""}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                        isBusy
                          ? "bg-amber-500/20 text-amber-300"
                          : isOffline
                          ? "bg-slate-700/60 text-slate-400"
                          : "bg-emerald-500/20 text-emerald-300"
                      }`}
                    >
                      {isBusy ? "Đang Render" : isOffline ? "Offline" : "Sẵn sàng"}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(m.capabilities || []).map((cap) => (
                      <span
                        key={cap}
                        className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-300"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>

                  {isBusy && (job || m.current_episode_id) ? (
                    <div className="mt-4 rounded-lg border border-white/10 bg-black/30 p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-amber-300">
                          {m.current_episode_id || job?.episode_id}
                        </span>
                        <span className="font-mono text-slate-300 tabular-nums">
                          {job?.progress_pct ?? m.current_progress}% · ETA{" "}
                          {formatEta(job?.eta_sec ?? null)}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-xs text-slate-200">
                        {ep?.title || "Đang xử lý tập..."}
                      </p>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-500"
                          style={{
                            width: `${Math.max(4, job?.progress_pct ?? m.current_progress)}%`,
                          }}
                        />
                      </div>
                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="font-mono text-emerald-300">
                          Bước: {job?.stage || m.current_stage}
                        </span>
                        <span>
                          {stageIdx >= 0
                            ? `${stageIdx + 1}/${PIPELINE_STAGES.length}`
                            : "active"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Heartbeat: {formatAgo(m.last_heartbeat_at)}</span>
                      <span className="font-mono text-slate-500">{m.id}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Active & Queued Render Jobs */}
      <section className="rounded-2xl border border-white/10 bg-[#121620] p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Activity className="h-4 w-4 text-amber-400" />
            Hàng đợi Render Realtime ({activeJobs.length} đang chờ/chạy)
          </h2>
          <span className="text-xs text-slate-400">
            Ưu tiên cao được máy rảnh nhận trước
          </span>
        </div>

        {activeJobs.length === 0 ? (
          <p className="rounded-xl border border-white/5 bg-black/20 p-5 text-center text-sm text-slate-400">
            Hàng đợi đang trống. Qua tab <strong>Backlog 252 tập</strong> bấm nút{" "}
            <span className="text-amber-300">Đẩy vào hàng đợi</span> để các máy tự động nhận render.
          </p>
        ) : (
          <div className="space-y-2.5">
            {activeJobs.map((job) => {
              const ep = episodesById[job.episode_id];
              const ch = CHANNEL_META[job.channel_id] || CHANNEL_META.bhtl;
              const isExpanded = expandedLogJobId === job.id;
              return (
                <div
                  key={job.id}
                  className="rounded-xl border border-white/10 bg-[#171c29] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${ch.badge}`}
                        >
                          {ch.short}
                        </span>
                        <span className="font-mono text-xs font-bold text-white">
                          {job.episode_id}
                        </span>
                        <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                          {job.job_type}
                        </span>
                        <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                          P{job.priority}
                        </span>
                        {job.assigned_machine_id && (
                          <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] text-emerald-300">
                            @ {job.assigned_machine_id}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-sm font-medium text-slate-200">
                        {ep?.title || job.script_git_path || job.episode_id}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-36">
                        <div className="flex justify-between font-mono text-[11px] text-slate-300 tabular-nums">
                          <span>{job.stage}</span>
                          <span>{job.progress_pct}%</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full bg-amber-400 transition-all"
                            style={{ width: `${Math.max(3, job.progress_pct)}%` }}
                          />
                        </div>
                      </div>

                      {job.status === "queued" && (
                        <button
                          onClick={() => onBumpPriority(job.id)}
                          title="Đẩy lên ưu tiên cao nhất"
                          className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10 hover:text-amber-300"
                        >
                          <ArrowUpCircle className="h-4 w-4" />
                        </button>
                      )}
                      {job.log_tail && (
                        <button
                          onClick={() =>
                            setExpandedLogJobId(isExpanded ? null : job.id)
                          }
                          title="Xem log trực tiếp"
                          className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10"
                        >
                          <Terminal className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => onCancelJob(job.id)}
                        title="Hủy job"
                        className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {isExpanded && job.log_tail && (
                    <pre className="mt-3 max-h-40 overflow-auto rounded-lg bg-black/60 p-3 font-mono text-[11px] text-emerald-300">
                      {job.log_tail}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Finished / Failed Jobs */}
      {recentJobs.length > 0 && (
        <section className="rounded-2xl border border-white/10 bg-[#121620] p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-200">
            <Clock className="h-4 w-4 text-slate-400" />
            Lịch sử Render Gần nhất
          </h2>
          <div className="divide-y divide-white/5">
            {recentJobs.map((job) => {
              const ep = episodesById[job.episode_id];
              return (
                <div
                  key={job.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        job.status === "done"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : job.status === "qa_failed"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-red-500/20 text-red-300"
                      }`}
                    >
                      {job.status}
                    </span>
                    <span className="font-mono font-bold text-white">
                      {job.episode_id}
                    </span>
                    <span className="text-slate-400">
                      {ep?.title || job.job_type}
                    </span>
                    {job.error_message && (
                      <span className="inline-flex items-center gap-1 text-red-300">
                        <AlertTriangle className="h-3 w-3" />
                        {job.error_message.slice(0, 70)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-500">
                      {job.assigned_machine_id || "—"}
                    </span>
                    {(job.status === "failed" || job.status === "qa_failed") && (
                      <button
                        onClick={() => onRetryJob(job.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-slate-200 hover:bg-white/10"
                      >
                        <RotateCcw className="h-3 w-3" /> Chạy lại
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
