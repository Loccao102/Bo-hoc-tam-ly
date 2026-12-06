"use client";

import React from "react";
import { BookOpen, CheckCircle2, Clock } from "lucide-react";
import { CHANNEL_META, Episode, ResearchPack } from "@/lib/types";

interface Props {
  packs: ResearchPack[];
  episodes: Episode[];
}

export const ResearchPacksView: React.FC<Props> = ({ packs, episodes }) => {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-teal-500/30 bg-teal-500/[0.06] p-4 text-xs text-teal-200">
        <strong>Đòn bẩy 1 Nghiên cứu → 2 Kênh (VI + EN):</strong> 13 gói Research Pack dưới đây gom chung nguồn bài báo gốc, số liệu kiểm chứng & tư liệu ảnh đã kiểm duyệt bản quyền cho cả{" "}
        <strong>Bò Học Tâm Lý</strong> và <strong>MindBull EN</strong> — giảm ~40% công tra cứu mà vẫn giữ 2 kịch bản văn hóa hoàn toàn tách biệt.
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {packs.map((rp) => {
          const linked = episodes.filter((e) => e.research_pack_id === rp.id);
          return (
            <div
              key={rp.id}
              className="rounded-2xl border border-white/10 bg-[#121620] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] font-bold text-teal-300">
                    {rp.id} · {rp.lane}
                  </span>
                  <h3 className="mt-1 text-sm font-bold text-white">{rp.title}</h3>
                </div>
                {rp.rights_verified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> Cleared
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-700/60 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                    <Clock className="h-3 w-3" /> Chưa lập pack
                  </span>
                )}
              </div>

              <div className="mt-3 space-y-1.5">
                {linked.map((ep) => {
                  const ch = CHANNEL_META[ep.channel_id] || CHANNEL_META.bhtl;
                  return (
                    <div
                      key={ep.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-white/5 bg-black/25 px-2.5 py-1.5 text-xs"
                    >
                      <div className="min-w-0 flex-1 truncate">
                        <span className={`mr-2 font-mono font-bold ${ch.color}`}>
                          {ep.id}
                        </span>
                        <span className="text-slate-200">{ep.title}</span>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] uppercase text-slate-400">
                        {ep.format}
                      </span>
                    </div>
                  );
                })}
              </div>

              {rp.git_path && (
                <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                  <BookOpen className="h-3 w-3" /> {rp.git_path}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
