"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  Volume2,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { Episode, QaReport } from "@/lib/types";

interface Props {
  reports: QaReport[];
  episodesById: Record<string, Episode>;
  onDecision: (
    reportId: string,
    episodeId: string,
    decision: "approved" | "rejected",
    notes: string
  ) => void;
}

export const QaReviewRoom: React.FC<Props> = ({
  reports,
  episodesById,
  onDecision,
}) => {
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [notesById, setNotesById] = useState<Record<string, string>>({});

  if (reports.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 bg-[#121620] p-10 text-center">
        <ImageIcon className="mx-auto mb-3 h-8 w-8 text-slate-500" />
        <h3 className="text-sm font-bold text-white">
          Chưa có tập nào chờ duyệt QA
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Khi một máy worker render xong, hệ thống tự đẩy Contact Sheet 24 khung hình, Cover, chỉ số LUFS/ASR và link Google Drive vào đây để bạn duyệt trong 2 phút.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reports.map((r) => {
        const ep = episodesById[r.episode_id];
        return (
          <div
            key={r.id}
            className="rounded-2xl border border-white/10 bg-[#121620] p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-amber-300">
                    {r.episode_id}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      r.passed
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-red-500/20 text-red-300"
                    }`}
                  >
                    {r.passed ? "AUTO-QA PASS" : "AUTO-QA WARNING"}
                  </span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-slate-300">
                    Quyết định: {r.reviewer_decision}
                  </span>
                </div>
                <h3 className="mt-1 text-base font-bold text-white">
                  {ep?.title || r.episode_id}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {(r.drive_links || []).map((dl) => (
                  <a
                    key={dl.url}
                    href={dl.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
                    {dl.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Automated Metrics Strip */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-xl border border-white/5 bg-black/30 p-3">
                <div className="flex items-center gap-1 text-[10px] uppercase text-slate-400">
                  <Volume2 className="h-3 w-3" /> Loudness
                </div>
                <div className="mt-1 font-mono text-sm font-bold text-white">
                  {r.lufs != null ? `${r.lufs} LUFS` : "—"}
                </div>
              </div>
              <div className="rounded-xl border border-white/5 bg-black/30 p-3">
                <div className="text-[10px] uppercase text-slate-400">True Peak</div>
                <div className="mt-1 font-mono text-sm font-bold text-white">
                  {r.true_peak_db != null ? `${r.true_peak_db} dBTP` : "—"}
                </div>
              </div>
              <div className="rounded-xl border border-white/5 bg-black/30 p-3">
                <div className="text-[10px] uppercase text-slate-400">ASR Match</div>
                <div className="mt-1 font-mono text-sm font-bold text-emerald-300">
                  {r.asr_match_pct != null ? `${r.asr_match_pct}%` : "—"}
                </div>
              </div>
              <div className="rounded-xl border border-white/5 bg-black/30 p-3">
                <div className="text-[10px] uppercase text-slate-400">Max Tĩnh</div>
                <div className="mt-1 font-mono text-sm font-bold text-white">
                  {r.max_static_sec != null ? `${r.max_static_sec}s` : "—"}
                </div>
              </div>
              <div className="rounded-xl border border-white/5 bg-black/30 p-3">
                <div className="text-[10px] uppercase text-slate-400">Thời lượng</div>
                <div className="mt-1 font-mono text-sm font-bold text-white">
                  {r.duration_sec != null ? `${Math.round(r.duration_sec)}s` : "—"}
                </div>
              </div>
            </div>

            {r.warnings && r.warnings.length > 0 && (
              <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="h-3.5 w-3.5" /> Cảnh báo tự động:
                </div>
                <ul className="mt-1 list-disc pl-5">
                  {r.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Previews */}
            {(r.contact_sheet_url || r.cover_16x9_url || r.cover_9x16_url) && (
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {r.contact_sheet_url && (
                  <button
                    onClick={() => setZoomImage(r.contact_sheet_url)}
                    className="group overflow-hidden rounded-xl border border-white/10 bg-black/40 text-left"
                  >
                    <img
                      src={r.contact_sheet_url}
                      alt="Contact Sheet"
                      className="h-44 w-full object-cover transition group-hover:scale-105"
                    />
                    <div className="px-3 py-1.5 text-[11px] font-medium text-slate-300">
                      Contact Sheet (bấm phóng to)
                    </div>
                  </button>
                )}
                {r.cover_16x9_url && (
                  <button
                    onClick={() => setZoomImage(r.cover_16x9_url)}
                    className="group overflow-hidden rounded-xl border border-white/10 bg-black/40 text-left"
                  >
                    <img
                      src={r.cover_16x9_url}
                      alt="Cover 16:9"
                      className="h-44 w-full object-cover transition group-hover:scale-105"
                    />
                    <div className="px-3 py-1.5 text-[11px] font-medium text-slate-300">
                      Thumbnail 16:9
                    </div>
                  </button>
                )}
                {r.cover_9x16_url && (
                  <button
                    onClick={() => setZoomImage(r.cover_9x16_url)}
                    className="group overflow-hidden rounded-xl border border-white/10 bg-black/40 text-left"
                  >
                    <img
                      src={r.cover_9x16_url}
                      alt="Cover 9:16"
                      className="h-44 w-full object-contain transition group-hover:scale-105"
                    />
                    <div className="px-3 py-1.5 text-[11px] font-medium text-slate-300">
                      Cover Shorts 9:16
                    </div>
                  </button>
                )}
              </div>
            )}

            {/* Reviewer Action Bar */}
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
              <input
                value={notesById[r.id] || ""}
                onChange={(e) =>
                  setNotesById((p) => ({ ...p, [r.id]: e.target.value }))
                }
                placeholder="Ghi chú chỉnh sửa (nếu cần sửa nhịp/giọng/ảnh)..."
                className="min-w-[240px] flex-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />
              <button
                onClick={() =>
                  onDecision(r.id, r.episode_id, "rejected", notesById[r.id] || "")
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs font-bold text-red-300 hover:bg-red-500/20"
              >
                <XCircle className="h-4 w-4" /> Yêu cầu sửa
              </button>
              <button
                onClick={() =>
                  onDecision(r.id, r.episode_id, "approved", notesById[r.id] || "Approved")
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                <CheckCircle2 className="h-4 w-4" /> Chốt tập (Approved)
              </button>
            </div>
          </div>
        );
      })}

      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6"
        >
          <img
            src={zoomImage}
            alt="Zoomed QA Preview"
            className="max-h-[90vh] max-w-[95vw] rounded-xl border border-white/20 object-contain"
          />
        </div>
      )}
    </div>
  );
};
