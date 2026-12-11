"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ExternalLink,
  Film,
  Layers,
  Play,
  Search,
  Sparkles,
} from "lucide-react";
import { ALL_CHANNEL_IDS, CHANNEL_META, ChannelId, Episode, EpisodeStatus, JobType } from "@/lib/types";

const STATUS_STYLE: Record<EpisodeStatus, string> = {
  idea: "bg-slate-700/50 text-slate-300 border-slate-600/40",
  duplicate_blocked: "bg-red-500/15 text-red-300 border-red-500/40",
  researched: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  scripted: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  queued: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  rendering: "bg-orange-500/20 text-orange-300 border-orange-500/40 animate-pulse",
  qa_review: "bg-purple-500/20 text-purple-300 border-purple-500/40",
  approved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  published: "bg-emerald-600/25 text-emerald-200 border-emerald-400/50",
};

interface Props {
  episodes: Episode[];
  onEnqueue: (ep: Episode, jobType: JobType, priority: number) => void;
  onStatusChange: (episodeId: string, status: EpisodeStatus) => void;
}

export const BacklogTable: React.FC<Props> = ({
  episodes,
  onEnqueue,
  onStatusChange,
}) => {
  const [channel, setChannel] = useState<"all" | ChannelId>("all");
  const [format, setFormat] = useState<"all" | "longform" | "short">("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [enqueueTarget, setEnqueueTarget] = useState<Episode | null>(null);
  const [jobType, setJobType] = useState<JobType>("full_pipeline");
  const [priority, setPriority] = useState<number>(60);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return episodes.filter((ep) => {
      if (channel !== "all" && ep.channel_id !== channel) return false;
      if (format !== "all" && ep.format !== format) return false;
      if (statusFilter !== "all" && ep.status !== statusFilter) return false;
      if (q) {
        const hay = `${ep.id} ${ep.title} ${ep.evidence_summary || ""} ${ep.pillar || ""} ${ep.research_pack_id || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [episodes, channel, format, statusFilter, query]);

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#121620] p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm mã tập (BHTL-L04, MB-L07, LC-01), thí nghiệm, chủ đề..."
            className="w-full rounded-xl border border-white/10 bg-black/30 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", ...ALL_CHANNEL_IDS] as const).map((c) => (
            <button
              key={c}
              onClick={() => setChannel(c)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                channel === c
                  ? "bg-white text-slate-950"
                  : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {c === "all" ? `Tất cả (${episodes.length})` : CHANNEL_META[c].short}
            </button>
          ))}
        </div>

        <select
          value={format}
          onChange={(e) => setFormat(e.target.value as "all" | "longform" | "short")}
          className="rounded-lg border border-white/10 bg-[#181e2c] px-3 py-1.5 text-xs text-slate-200"
        >
          <option value="all">Mọi định dạng</option>
          <option value="longform">Long-form 16:9</option>
          <option value="short">Shorts 9:16</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-white/10 bg-[#181e2c] px-3 py-1.5 text-xs text-slate-200"
        >
          <option value="all">Mọi trạng thái</option>
          <option value="idea">Idea</option>
          <option value="scripted">Scripted</option>
          <option value="queued">Queued</option>
          <option value="rendering">Rendering</option>
          <option value="qa_review">QA Review</option>
          <option value="approved">Approved</option>
          <option value="published">Published</option>
          <option value="duplicate_blocked">Trùng lặp (Cần thay)</option>
        </select>
      </div>

      <div className="text-xs text-slate-400">
        Hiển thị <strong className="text-white">{filtered.length}</strong> /{" "}
        {episodes.length} tập kế hoạch
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#121620]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 bg-white/[0.02] text-[11px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3">Mã / Kênh</th>
              <th className="px-4 py-3">Tiêu đề & Nguồn nghiên cứu</th>
              <th className="px-4 py-3">Định dạng</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.slice(0, 120).map((ep) => {
              const ch = CHANNEL_META[ep.channel_id] || CHANNEL_META.bhtl;
              return (
                <tr
                  key={ep.id}
                  className="transition hover:bg-white/[0.025]"
                >
                  <td className="whitespace-nowrap px-4 py-3 align-top">
                    <div className="font-mono text-xs font-bold text-white">
                      {ep.id}
                    </div>
                    <span
                      className={`mt-1 inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold ${ch.badge}`}
                    >
                      {ch.short}
                    </span>
                    {ep.month_bucket && (
                      <div className="mt-1 text-[10px] text-slate-500">
                        {ep.month_bucket}
                      </div>
                    )}
                  </td>

                  <td className="max-w-xl px-4 py-3 align-top">
                    <div className="font-semibold text-slate-100">{ep.title}</div>
                    {ep.evidence_summary && (
                      <div className="mt-1 text-[11px] text-slate-400">
                        {ep.evidence_summary}
                      </div>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {ep.research_pack_id && (
                        <span className="inline-flex items-center gap-1 rounded bg-teal-500/15 px-1.5 py-0.5 font-mono text-[10px] text-teal-300">
                          <Layers className="h-2.5 w-2.5" />
                          {ep.research_pack_id}
                        </span>
                      )}
                      {ep.parent_episode_id && (
                        <span className="rounded bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                          cắt từ {ep.parent_episode_id}
                        </span>
                      )}
                      {ep.overlap_note && (
                        <span className="inline-flex items-center gap-1 rounded bg-red-500/10 px-1.5 py-0.5 text-[10px] text-red-300">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          {ep.overlap_note.slice(0, 72)}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 align-top">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        ep.format === "longform"
                          ? "bg-amber-500/20 text-amber-200"
                          : "bg-slate-700/60 text-slate-200"
                      }`}
                    >
                      <Film className="h-3 w-3" />
                      {ep.format === "longform" ? "16:9 LONG" : "9:16 SHORT"}
                    </span>
                    <div className="mt-1 font-mono text-[10px] text-slate-500">
                      {ep.source_type}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 align-top">
                    <select
                      value={ep.status}
                      onChange={(e) =>
                        onStatusChange(ep.id, e.target.value as EpisodeStatus)
                      }
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold focus:outline-none ${STATUS_STYLE[ep.status]}`}
                    >
                      <option value="idea" className="bg-slate-900 text-slate-200">Idea</option>
                      <option value="researched" className="bg-slate-900 text-slate-200">Researched</option>
                      <option value="scripted" className="bg-slate-900 text-slate-200">Scripted</option>
                      <option value="queued" className="bg-slate-900 text-slate-200">Queued</option>
                      <option value="rendering" className="bg-slate-900 text-slate-200">Rendering</option>
                      <option value="qa_review" className="bg-slate-900 text-slate-200">QA Review</option>
                      <option value="approved" className="bg-slate-900 text-slate-200">Approved</option>
                      <option value="published" className="bg-slate-900 text-slate-200">Published</option>
                      <option value="duplicate_blocked" className="bg-slate-900 text-red-300">Trùng lặp</option>
                    </select>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-right align-top">
                    <div className="flex items-center justify-end gap-1.5">
                      {ep.drive_folder_url && (
                        <a
                          href={ep.drive_folder_url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10"
                          title="Mở thư mục Google Drive"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button
                        disabled={ep.status === "duplicate_blocked"}
                        onClick={() => {
                          setEnqueueTarget(ep);
                          setJobType(
                            ep.format === "longform" ? "full_pipeline" : "short_only"
                          );
                          setPriority(ep.format === "longform" ? 80 : 50);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <Play className="h-3 w-3 fill-current" /> Render
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Enqueue Modal */}
      {enqueueTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#151a26] p-5 shadow-2xl">
            <div className="flex items-center gap-2 text-amber-300">
              <Sparkles className="h-4 w-4" />
              <span className="font-mono text-xs font-bold">
                ĐẨY VÀO HÀNG ĐỢI ĐA MÁY · {enqueueTarget.id}
              </span>
            </div>
            <h3 className="mt-2 text-base font-bold text-white">
              {enqueueTarget.title}
            </h3>
            <p className="mt-1 font-mono text-xs text-slate-400">
              Script: {enqueueTarget.script_git_path}
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Chế độ Render
                </label>
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value as JobType)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white"
                >
                  <option value="full_pipeline">
                    Full Pipeline (16:9 Master + Derived Shorts 9:16 + Covers + QA)
                  </option>
                  <option value="short_only">Short 9:16 + Cover + QA</option>
                  <option value="stills_qa">
                    Chỉ xuất Stills & Cover QA (nhanh 20s)
                  </option>
                  <option value="re_slice_shorts">
                    Chỉ cắt lại Derived Shorts (Zero-re-TTS)
                  </option>
                </select>
              </div>

              <div>
                <label className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>Độ ưu tiên hàng đợi</span>
                  <span className="font-mono text-amber-300">P{priority}</span>
                </label>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={10}
                  value={priority}
                  onChange={(e) => setPriority(Number(e.target.value))}
                  className="mt-1 w-full accent-amber-400"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setEnqueueTarget(null)}
                className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  onEnqueue(enqueueTarget, jobType, priority);
                  setEnqueueTarget(null);
                }}
                className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                Xác nhận đẩy Queue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
