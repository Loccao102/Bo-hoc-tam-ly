"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FlaskConical,
  FolderOpen,
  History,
  Image as ImageIcon,
  Images,
  Loader2,
  MessageSquare,
  PackageCheck,
  Pencil,
  Play,
  RefreshCw,
  Search,
  Send,
  Settings,
  AlertTriangle,
} from "lucide-react";
import type { LocalEpisodeEnriched } from "@/lib/localRunner";
import type { ChannelId } from "@/lib/types";
import type { ChannelPublishStatus } from "@/components/PublishModal";

interface ScheduleItem {
  slot: string;
  episode: string;
  format: string;
  platforms: string[];
  title: string;
  status?: Record<
    string,
    {
      ok?: boolean;
      url?: string;
      quota_wait?: boolean;
      error?: string;
      scheduled_at?: string;
    }
  >;
}

interface PublishHistoryEntry {
  timestamp: string;
  episode_id: string;
  channel: string;
  platforms: string[];
  scheduled_at?: string | null;
  ok: boolean;
  results?: Record<string, { ok?: boolean; url?: string; error?: string }>;
}

interface FbPostImageStatus {
  path: string;
  exists: boolean;
}

interface FbPostPublishResult {
  fb_post_id?: string;
  url?: string;
  publish_state?: string;
  published_at?: string;
  scheduled_at?: string | null;
  media_fbids?: string[];
  first_comment?: {
    ok?: boolean;
    status?: string;
    note?: string;
    comment_id?: string;
    error?: string;
  } | null;
}

interface FbPostItem {
  id: string;
  type: "photo" | "carousel" | string;
  title: string;
  topic?: string;
  suggested_slot?: string;
  images: string[];
  imageStatuses?: FbPostImageStatus[];
  allImagesExist?: boolean;
  message: string;
  first_comment?: string | null;
  linked_episode?: string | null;
  status?: string;
  publish_result?: FbPostPublishResult | null;
}

interface FbPostActionFeedback {
  ok: boolean;
  dry_run?: boolean;
  ready_to_publish?: boolean;
  post_mode?: string;
  publish_state?: string;
  publish_at?: string | null;
  url?: string;
  fb_post_id?: string;
  warnings?: string[];
  error?: string;
  first_comment?: {
    status?: string;
    note?: string;
    error?: string;
  } | null;
}

interface PublishingHubProps {
  channel: ChannelId;
  channelName: string;
  episodes: LocalEpisodeEnriched[];
  onOpenPublish: (episodeId: string) => void;
  onOpenConfig: () => void;
  onOpenFolder: (slug: string) => void;
  onNotify: (msg: string) => void;
}

type HubTab = "schedule" | "ready" | "fb_posts" | "history";

function toDatetimeLocalValue(iso?: string | null): string {
  if (!iso) return "";
  const m = iso.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/);
  return m ? m[1] : "";
}

function toVietnamIso(localVal: string): string | undefined {
  const trimmed = localVal.trim();
  if (!trimmed) return undefined;
  if (/[+-]\d{2}:\d{2}$/.test(trimmed) || trimmed.endsWith("Z")) {
    return trimmed;
  }
  return trimmed.length === 16 ? `${trimmed}:00+07:00` : `${trimmed}+07:00`;
}

function formatSlot(iso: string): { date: string; time: string } {
  const m = iso.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  if (!m) return { date: iso, time: "" };
  const [, d, t] = m;
  const [y, mo, da] = d.split("-");
  return { date: `${da}/${mo}/${y}`, time: t };
}

export const PublishingHub: React.FC<PublishingHubProps> = ({
  channel,
  channelName,
  episodes,
  onOpenPublish,
  onOpenConfig,
  onOpenFolder,
  onNotify,
}) => {
  const [tab, setTab] = useState<HubTab>("schedule");
  const [search, setSearch] = useState("");
  const [fmtFilter, setFmtFilter] = useState<"all" | "short" | "longform">("all");
  const [loading, setLoading] = useState(true);
  const [runningBatch, setRunningBatch] = useState(false);

  const [conn, setConn] = useState<ChannelPublishStatus>({
    youtubeConnected: false,
    facebookConnected: false,
    tiktokConnected: false,
    fbPageId: "",
    tiktokName: "",
  });
  const [scheduleItems, setScheduleItems] = useState<ScheduleItem[]>([]);
  const [fbPosts, setFbPosts] = useState<FbPostItem[]>([]);
  const [fbSlots, setFbSlots] = useState<Record<string, string>>({});
  const [fbDraftMessages, setFbDraftMessages] = useState<Record<string, string>>({});
  const [editingFbId, setEditingFbId] = useState<string | null>(null);
  const [fbBusyKey, setFbBusyKey] = useState<string | null>(null);
  const [fbFeedback, setFbFeedback] = useState<Record<string, FbPostActionFeedback>>({});
  const [history, setHistory] = useState<PublishHistoryEntry[]>([]);

  const applyFbPosts = useCallback((posts: FbPostItem[]) => {
    setFbPosts(posts);
    setFbSlots((prev) => {
      const next = { ...prev };
      for (const p of posts) {
        if (next[p.id] === undefined) {
          next[p.id] = toDatetimeLocalValue(p.publish_result?.scheduled_at || p.suggested_slot);
        }
      }
      return next;
    });
  }, []);

  const loadPublishData = useCallback(async () => {
    try {
      const res = await fetch("/api/local/publish", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.channels?.[channel]) {
        setConn(data.channels[channel]);
      } else {
        setConn({
          youtubeConnected: false,
          facebookConnected: false,
          tiktokConnected: false,
          fbPageId: "",
          tiktokName: "",
        });
      }
      const chSched = data.schedules?.[channel] || (data.schedule?.channel === channel ? data.schedule : null);
      setScheduleItems(chSched?.items || []);
      const chFbBatch = data.fbPosts?.[channel];
      applyFbPosts(Array.isArray(chFbBatch?.posts) ? chFbBatch.posts : []);
      setHistory(
        (data.history || []).filter(
          (h: PublishHistoryEntry) => !h.channel || h.channel === channel
        )
      );
    } finally {
      setLoading(false);
    }
  }, [channel, applyFbPosts]);

  useEffect(() => {
    setLoading(true);
    void loadPublishData();
    const timer = setInterval(loadPublishData, 8000);
    return () => clearInterval(timer);
  }, [loadPublishData]);

  const renderedEpisodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return episodes
      .filter((e) => e.channel_id === channel && (e.hasRenderedMp4 || Boolean(e.drive_folder_url)))
      .filter((e) => (fmtFilter === "all" ? true : e.format === fmtFilter))
      .filter((e) => {
        if (!q) return true;
        return e.id.toLowerCase().includes(q) || e.title.toLowerCase().includes(q);
      })
      .sort((a, b) => a.id.localeCompare(b.id));
  }, [episodes, channel, fmtFilter, search]);

  const scheduleStats = useMemo(() => {
    let ytDone = 0;
    let ytTotal = 0;
    let fbDone = 0;
    let fbTotal = 0;
    let ytQuotaPending = 0;
    for (const it of scheduleItems) {
      if (it.platforms.includes("youtube")) {
        ytTotal++;
        if (it.status?.youtube?.ok) ytDone++;
        else if (it.status?.youtube?.quota_wait) ytQuotaPending++;
      }
      if (it.platforms.includes("facebook")) {
        fbTotal++;
        if (it.status?.facebook?.ok) fbDone++;
      }
    }
    return { ytDone, ytTotal, fbDone, fbTotal, ytQuotaPending };
  }, [scheduleItems]);

  const handleResumeSchedule = async (platforms: string) => {
    setRunningBatch(true);
    try {
      const res = await fetch("/api/local/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run_schedule", channel, platforms }),
      });
      const data = await res.json();
      onNotify(data.message || "Đã khởi chạy hàng đợi hẹn giờ!");
      setTimeout(() => void loadPublishData(), 4000);
    } finally {
      setRunningBatch(false);
    }
  };

  const handlePublishFbPost = async (post: FbPostItem, dryRun: boolean) => {
    const busyKey = `${post.id}:${dryRun ? "dry" : "live"}`;
    setFbBusyKey(busyKey);
    try {
      const slotVal = fbSlots[post.id] ?? toDatetimeLocalValue(post.suggested_slot);
      const publishAt = toVietnamIso(slotVal);
      const editedMessage = fbDraftMessages[post.id];

      const res = await fetch("/api/local/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "publish_fb_post",
          channel,
          postId: post.id,
          message: editedMessage !== undefined ? editedMessage : undefined,
          publishAt,
          dryRun,
        }),
      });
      const data = await res.json();
      setFbFeedback((prev) => ({ ...prev, [post.id]: data }));
      if (data.fbPosts?.[channel]?.posts) {
        applyFbPosts(data.fbPosts[channel].posts);
      }

      if (data.ok) {
        if (dryRun) {
          onNotify(
            `Dry-Run ${post.id} hoàn tất (${data.ready_to_publish ? "Sẵn sàng đăng" : "Cần kiểm tra cảnh báo"}).`
          );
        } else {
          onNotify(
            `${post.id}: ${data.publish_state === "SCHEDULED" ? "Đã hẹn lịch đăng" : "Đã đăng ngay"} lên Facebook Page!`
          );
          setEditingFbId(null);
          void loadPublishData();
        }
      } else {
        onNotify(`Lỗi ${post.id}: ${data.error || "Không thể xử lý yêu cầu"}`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setFbFeedback((prev) => ({ ...prev, [post.id]: { ok: false, dry_run: dryRun, error: msg } }));
      onNotify(`Lỗi ${post.id}: ${msg}`);
    } finally {
      setFbBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* PLATFORM CONNECTION STRIP */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-2xl border border-[#E6E3DC] bg-white p-4">
          <div className="flex items-center gap-3">
            <span
              className={`h-3 w-3 rounded-full ${
                conn.youtubeConnected ? "bg-emerald-500" : "bg-amber-400"
              }`}
            />
            <div>
              <div className="text-sm font-bold text-zinc-900">YouTube</div>
              <div className="text-xs text-zinc-500">
                {conn.youtubeConnected ? "OAuth sẵn sàng (Shorts & Long)" : "Chưa kết nối"}
              </div>
            </div>
          </div>
          <button
            onClick={onOpenConfig}
            className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            {conn.youtubeConnected ? "Cấu hình" : "Kết nối"}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#E6E3DC] bg-white p-4">
          <div className="flex items-center gap-3">
            <span
              className={`h-3 w-3 rounded-full ${
                conn.facebookConnected ? "bg-emerald-500" : "bg-amber-400"
              }`}
            />
            <div>
              <div className="text-sm font-bold text-zinc-900">Facebook Reels</div>
              <div className="text-xs text-zinc-500">
                {conn.facebookConnected ? `Page ${conn.fbPageId}` : "Chưa cấu hình"}
              </div>
            </div>
          </div>
          <button
            onClick={onOpenConfig}
            className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            {conn.facebookConnected ? "Cấu hình" : "Kết nối"}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#E6E3DC] bg-white p-4">
          <div className="flex items-center gap-3">
            <span
              className={`h-3 w-3 rounded-full ${
                conn.tiktokConnected ? "bg-emerald-500" : "bg-amber-400"
              }`}
            />
            <div>
              <div className="text-sm font-bold text-zinc-900">TikTok</div>
              <div className="text-xs text-zinc-500">
                {conn.tiktokConnected ? conn.tiktokName || "OAuth đã kết nối" : "Chưa kết nối OAuth"}
              </div>
            </div>
          </div>
          <button
            onClick={onOpenConfig}
            className="rounded-lg border border-zinc-200 bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-zinc-800"
          >
            {conn.tiktokConnected ? "Cấu hình" : "Kết nối ngay"}
          </button>
        </div>
      </section>

      {/* SUB-TAB NAVIGATION */}
      <section className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E3DC] pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("schedule")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === "schedule"
                ? "bg-zinc-900 text-white"
                : "bg-white text-zinc-700 ring-1 ring-[#E2DFD7] hover:bg-zinc-50"
            }`}
          >
            <Calendar className="h-4 w-4" />
            Lịch đăng 14 ngày
            {scheduleItems.length > 0 && (
              <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-xs tabular-nums">
                {scheduleItems.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setTab("ready")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === "ready"
                ? "bg-zinc-900 text-white"
                : "bg-white text-zinc-700 ring-1 ring-[#E2DFD7] hover:bg-zinc-50"
            }`}
          >
            <PackageCheck className="h-4 w-4" />
            Kho video sẵn sàng đăng
            <span className="rounded-md bg-zinc-200/70 px-1.5 py-0.5 text-xs tabular-nums text-zinc-800">
              {renderedEpisodes.length}
            </span>
          </button>

          <button
            onClick={() => setTab("fb_posts")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === "fb_posts"
                ? "bg-zinc-900 text-white"
                : "bg-white text-zinc-700 ring-1 ring-[#E2DFD7] hover:bg-zinc-50"
            }`}
          >
            <Images className="h-4 w-4" />
            Bài viết FB (Ảnh / Album)
            {fbPosts.length > 0 && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-xs tabular-nums ${
                  tab === "fb_posts"
                    ? "bg-white/15 text-white"
                    : "bg-zinc-200/70 text-zinc-800"
                }`}
              >
                {fbPosts.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setTab("history")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === "history"
                ? "bg-zinc-900 text-white"
                : "bg-white text-zinc-700 ring-1 ring-[#E2DFD7] hover:bg-zinc-50"
            }`}
          >
            <History className="h-4 w-4" />
            Nhật ký đăng bài
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => void loadPublishData()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E2DFD7] bg-white px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Làm mới
          </button>
          <button
            onClick={onOpenConfig}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E2DFD7] bg-white px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            <Settings className="h-3.5 w-3.5" />
            Cài đặt YT / FB / TikTok
          </button>
        </div>
      </section>

      {/* TAB 1: 14-DAY BATCH SCHEDULE */}
      {tab === "schedule" && (
        <section className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E6E3DC] bg-white p-12 text-zinc-500">
              <Loader2 className="h-5 w-5 animate-spin" />
              Đang tải lịch đăng...
            </div>
          ) : scheduleItems.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E3DC] bg-white p-12 text-center">
              <div className="text-base font-semibold text-zinc-800">
                Chưa có lịch hàng loạt cho kênh {channelName}
              </div>
              <p className="mt-1 text-sm text-zinc-500">
                Bạn có thể chuyển sang tab <strong>Kho video sẵn sàng đăng</strong> để đăng hoặc hẹn giờ từng tập.
              </p>
            </div>
          ) : (
            <>
              {/* Progress Summary + Resume Button */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6E3DC] bg-white p-4">
                <div className="flex flex-wrap items-center gap-6 text-sm">
                  <div>
                    <div className="text-xs text-zinc-500">Facebook Reels đã hẹn</div>
                    <div className="text-xl font-bold tabular-nums text-blue-700">
                      {scheduleStats.fbDone} / {scheduleStats.fbTotal}
                    </div>
                  </div>
                  <div className="h-8 w-px bg-[#E6E3DC]" />
                  <div>
                    <div className="text-xs text-zinc-500">YouTube đã hẹn</div>
                    <div className="text-xl font-bold tabular-nums text-rose-700">
                      {scheduleStats.ytDone} / {scheduleStats.ytTotal}
                    </div>
                  </div>
                  {scheduleStats.ytQuotaPending > 0 && (
                    <>
                      <div className="h-8 w-px bg-[#E6E3DC]" />
                      <div className="flex items-center gap-1.5 text-xs font-medium text-amber-800">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        YouTube API giới hạn ~6 video/ngày (reset 15:00 VN)
                      </div>
                    </>
                  )}
                </div>

                {(scheduleStats.ytDone < scheduleStats.ytTotal ||
                  scheduleStats.fbDone < scheduleStats.fbTotal) && (
                  <button
                    onClick={() => void handleResumeSchedule("youtube,facebook,tiktok")}
                    disabled={runningBatch}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1F6F78] px-4 text-xs font-semibold text-white hover:bg-[#195a62] disabled:opacity-50"
                  >
                    {runningBatch ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4 fill-current" />
                    )}
                    Chạy tiếp các tập còn chờ
                  </button>
                )}
              </div>

              {/* Schedule Rows */}
              <div className="space-y-2.5">
                {scheduleItems.map((item) => {
                  const { date, time } = formatSlot(item.slot);
                  return (
                    <div
                      key={`${item.slot}-${item.episode}`}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E6E3DC] bg-white p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-24 shrink-0 rounded-xl bg-[#F4F2EC] px-2.5 py-2 text-center">
                          <div className="text-xs font-bold text-zinc-900">{date}</div>
                          <div className="mt-0.5 flex items-center justify-center gap-1 text-xs font-semibold text-[#1F6F78]">
                            <Clock className="h-3 w-3" />
                            {time}
                          </div>
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-zinc-800">
                              {item.episode.toUpperCase().startsWith("BHTL-")
                                ? item.episode.slice(0, 8).toUpperCase()
                                : item.episode}
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                item.format === "longform"
                                  ? "bg-teal-50 text-teal-800"
                                  : "bg-zinc-100 text-zinc-700"
                              }`}
                            >
                              {item.format === "longform" ? "Long 16:9" : "Short 9:16"}
                            </span>
                          </div>
                          <div className="mt-1 text-sm font-semibold text-zinc-900">
                            {item.title}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pl-28 sm:shrink-0 sm:pl-0">
                        {item.platforms.map((plat) => {
                          const pst = item.status?.[plat];
                          const isOk = pst?.ok === true;
                          const isQuota = pst?.quota_wait === true;
                          const hasErr = pst?.ok === false && !isQuota;
                          const badgeCls = isOk
                            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                            : isQuota
                              ? "border-amber-200 bg-amber-50 text-amber-800"
                              : hasErr
                                ? "border-rose-200 bg-rose-50 text-rose-800"
                                : "border-zinc-200 bg-zinc-50 text-zinc-600";

                          const label =
                            plat === "youtube" ? "YT" : plat === "facebook" ? "FB" : "TikTok";

                          return isOk && pst?.url ? (
                            <a
                              key={plat}
                              href={pst.url}
                              target="_blank"
                              rel="noreferrer"
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${badgeCls} hover:opacity-80`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {label} Đã hẹn
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span
                              key={plat}
                              title={pst?.error || "Chờ upload"}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${badgeCls}`}
                            >
                              {label}:{" "}
                              {isQuota
                                ? "Chờ quota ngày mai"
                                : hasErr
                                  ? "Lỗi"
                                  : "Đang chờ"}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      )}

      {/* TAB 2: RENDERED VIDEOS READY TO PUBLISH */}
      {tab === "ready" && (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm video đã render..."
                className="h-10 w-full rounded-xl border border-[#E2DFD7] bg-white pl-10 pr-4 text-sm text-zinc-900 outline-none focus:border-[#1F6F78]"
              />
            </div>

            <div className="flex gap-1.5">
              {(["all", "short", "longform"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFmtFilter(f)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    fmtFilter === f
                      ? "bg-zinc-900 text-white"
                      : "bg-white text-zinc-600 ring-1 ring-[#E2DFD7] hover:bg-zinc-50"
                  }`}
                >
                  {f === "all" ? "Tất cả" : f === "short" ? "Short 9:16" : "Long 16:9"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {renderedEpisodes.length === 0 ? (
              <div className="rounded-2xl border border-[#E6E3DC] bg-white p-12 text-center text-sm text-zinc-500">
                Chưa có video MP4 nào sẵn sàng đăng trong bộ lọc này.
              </div>
            ) : (
              renderedEpisodes.map((ep) => (
                <div
                  key={ep.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E6E3DC] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-zinc-800">{ep.id}</span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          ep.format === "longform"
                            ? "bg-teal-50 text-teal-800"
                            : "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        {ep.format === "longform" ? "Long 16:9" : "Short 9:16"}
                      </span>
                      {!ep.hasRenderedMp4 && ep.drive_folder_url && (
                        <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                          Trên Drive (tự tải khi đăng)
                        </span>
                      )}
                      {ep.status === "published" && (
                        <span className="rounded-md bg-zinc-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                          Đã đăng / Lên lịch
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-zinc-900">{ep.title}</div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {ep.drive_folder_url && (
                      <a
                        href={ep.drive_folder_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Drive
                      </a>
                    )}
                    {ep.localSlug && (
                      <button
                        onClick={() => onOpenFolder(ep.localSlug!)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        Mở file
                      </button>
                    )}
                    <button
                      onClick={() => onOpenPublish(ep.id)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Đăng YT / FB / TikTok
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB 3: FACEBOOK PHOTO / CAROUSEL EDITORIAL POSTS */}
      {tab === "fb_posts" && (
        <section className="space-y-4">
          {!conn.facebookConnected && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Kênh <strong>{channelName}</strong> chưa cấu hình Facebook Page ID & Token. Bạn vẫn có thể chạy{" "}
                  <strong>Dry-Run</strong> để kiểm tra ảnh và payload trước khi đăng thật.
                </span>
              </div>
              <button
                onClick={onOpenConfig}
                className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-semibold text-amber-900 hover:bg-amber-100"
              >
                Cấu hình Page
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E6E3DC] bg-white p-12 text-zinc-500">
              <Loader2 className="h-5 w-5 animate-spin" />
              Đang tải danh sách bài viết Facebook...
            </div>
          ) : fbPosts.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E3DC] bg-white p-12 text-center">
              <div className="text-base font-semibold text-zinc-800">
                Chưa có batch bài viết Facebook cho kênh {channelName}
              </div>
              <p className="mt-1 text-sm text-zinc-500">
                Thêm file <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs">content/fb_posts/{channel}/posts_batch_01.json</code>{" "}
                để quản lý bài đăng ảnh đơn và album carousel tại đây.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {fbPosts.map((post) => {
                const imgCount = post.images.length;
                const isCarousel = post.type === "carousel" || imgCount > 1;
                const readyCount = post.imageStatuses
                  ? post.imageStatuses.filter((s) => s.exists).length
                  : 0;
                const allReady = post.allImagesExist ?? (imgCount > 0 && readyCount === imgCount);
                const slotVal = fbSlots[post.id] ?? toDatetimeLocalValue(post.suggested_slot);
                const isScheduledAction = Boolean(slotVal.trim());
                const isEditing = editingFbId === post.id;
                const displayMessage = fbDraftMessages[post.id] ?? post.message;
                const isDryBusy = fbBusyKey === `${post.id}:dry`;
                const isLiveBusy = fbBusyKey === `${post.id}:live`;
                const fbRes = fbFeedback[post.id];
                const postStatus = post.status || "draft";

                return (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-[#E6E3DC] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                  >
                    {/* Card Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-zinc-900">
                            {post.id}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                              isCarousel
                                ? "bg-indigo-50 text-indigo-800"
                                : "bg-teal-50 text-teal-800"
                            }`}
                          >
                            {isCarousel ? (
                              <Images className="h-3 w-3" />
                            ) : (
                              <ImageIcon className="h-3 w-3" />
                            )}
                            {isCarousel ? `Album ${imgCount} ảnh` : "1 ảnh"}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                              allReady
                                ? "bg-emerald-50 text-emerald-800"
                                : "bg-amber-50 text-amber-800"
                            }`}
                          >
                            {allReady
                              ? `${imgCount}/${imgCount} ảnh sẵn sàng`
                              : `${readyCount}/${imgCount} ảnh có sẵn`}
                          </span>

                          {postStatus === "scheduled" && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                              <Clock className="h-3 w-3" />
                              Đã hẹn lịch
                            </span>
                          )}
                          {postStatus === "published" && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                              <CheckCircle2 className="h-3 w-3" />
                              Đã đăng
                            </span>
                          )}
                          {postStatus === "draft" && (
                            <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-600">
                              Bản nháp
                            </span>
                          )}

                          {post.publish_result?.url && (
                            <a
                              href={post.publish_result.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-blue-700"
                            >
                              Xem trên FB
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>

                        <h3 className="mt-1.5 text-base font-bold text-zinc-900">
                          {post.title}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!isEditing && fbDraftMessages[post.id] === undefined) {
                            setFbDraftMessages((prev) => ({ ...prev, [post.id]: post.message }));
                          }
                          setEditingFbId(isEditing ? null : post.id);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                      >
                        <Pencil className="h-3 w-3" />
                        {isEditing ? "Xong" : "Sửa text"}
                      </button>
                    </div>

                    {/* Full Post Text Preview or Editor */}
                    <div className="mt-3">
                      {isEditing ? (
                        <textarea
                          rows={9}
                          value={displayMessage}
                          onChange={(e) =>
                            setFbDraftMessages((prev) => ({ ...prev, [post.id]: e.target.value }))
                          }
                          className="w-full rounded-xl border border-[#1F6F78]/50 bg-[#FAF9F5] p-3 text-sm leading-relaxed text-zinc-800 outline-none focus:border-[#1F6F78]"
                        />
                      ) : (
                        <div className="whitespace-pre-line rounded-xl border border-[#ECE9E1] bg-[#FAF9F5] p-3.5 text-sm leading-relaxed text-zinc-800">
                          {displayMessage}
                        </div>
                      )}
                    </div>

                    {/* First Comment Preview */}
                    {post.first_comment && (
                      <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-sky-200/80 bg-sky-50/70 px-3 py-2 text-xs text-sky-900">
                        <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                        <div>
                          <span className="font-semibold">Bình luận đầu tiên (khi đăng ngay): </span>
                          <span>{post.first_comment}</span>
                        </div>
                      </div>
                    )}

                    {/* Image Files List */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-zinc-500">
                        Ảnh đính kèm ({imgCount}):
                      </span>
                      {(post.imageStatuses || post.images.map((p) => ({ path: p, exists: false }))).map(
                        (img, idx) => {
                          const fileName = img.path.split(/[\\/]/).pop() || img.path;
                          return (
                            <span
                              key={`${post.id}-img-${idx}`}
                              title={img.path}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 font-mono text-[11px] ${
                                img.exists
                                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-800"
                                  : "border-amber-200 bg-amber-50/70 text-amber-800"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  img.exists ? "bg-emerald-500" : "bg-amber-500"
                                }`}
                              />
                              {fileName}
                            </span>
                          );
                        }
                      )}
                    </div>

                    {/* Schedule Picker & Action Buttons */}
                    <div className="mt-4 flex flex-col gap-3 border-t border-[#ECE9E1] pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600">
                          <Clock className="h-3.5 w-3.5 text-[#1F6F78]" />
                          Giờ đăng (GMT+7):
                        </label>
                        <input
                          type="datetime-local"
                          value={slotVal}
                          onChange={(e) =>
                            setFbSlots((prev) => ({ ...prev, [post.id]: e.target.value }))
                          }
                          className="h-9 rounded-xl border border-[#E2DFD7] bg-white px-3 text-xs font-medium text-zinc-800 outline-none focus:border-[#1F6F78]"
                        />
                        {slotVal ? (
                          <button
                            type="button"
                            onClick={() => setFbSlots((prev) => ({ ...prev, [post.id]: "" }))}
                            className="rounded-lg px-2 py-1 text-[11px] font-semibold text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800"
                          >
                            Xóa giờ (đăng ngay)
                          </button>
                        ) : post.suggested_slot ? (
                          <button
                            type="button"
                            onClick={() =>
                              setFbSlots((prev) => ({
                                ...prev,
                                [post.id]: toDatetimeLocalValue(post.suggested_slot),
                              }))
                            }
                            className="rounded-lg px-2 py-1 text-[11px] font-semibold text-[#1F6F78] hover:bg-teal-50"
                          >
                            Dùng khung gợi ý ({formatSlot(post.suggested_slot).date}{" "}
                            {formatSlot(post.suggested_slot).time})
                          </button>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handlePublishFbPost(post, true)}
                          disabled={isDryBusy || isLiveBusy}
                          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E2DFD7] bg-white px-3.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
                        >
                          {isDryBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <FlaskConical className="h-3.5 w-3.5 text-indigo-600" />
                          )}
                          Dry-Run
                        </button>

                        <button
                          type="button"
                          onClick={() => void handlePublishFbPost(post, false)}
                          disabled={isDryBusy || isLiveBusy || !conn.facebookConnected}
                          title={
                            !conn.facebookConnected
                              ? "Cần cấu hình Facebook Page ID & Token trước khi đăng thật"
                              : undefined
                          }
                          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#1F6F78] px-4 text-xs font-semibold text-white hover:bg-[#195a62] disabled:opacity-50"
                        >
                          {isLiveBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Send className="h-3.5 w-3.5" />
                          )}
                          {isScheduledAction ? "Hẹn lịch đăng FB" : "Đăng ngay lên FB"}
                        </button>
                      </div>
                    </div>

                    {/* Inline Dry-Run / Publish Feedback */}
                    {fbRes && (
                      <div
                        className={`mt-3 rounded-xl border p-3 text-xs ${
                          !fbRes.ok
                            ? "border-rose-200 bg-rose-50 text-rose-900"
                            : fbRes.dry_run
                              ? "border-indigo-200 bg-indigo-50/70 text-indigo-950"
                              : "border-emerald-200 bg-emerald-50 text-emerald-900"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                          <span>
                            {!fbRes.ok
                              ? `Lỗi: ${fbRes.error || "Không xác định"}`
                              : fbRes.dry_run
                                ? `Dry-Run OK · ${fbRes.post_mode === "carousel_album" ? "Album Carousel" : "Ảnh đơn"} · ${fbRes.publish_state}${
                                    fbRes.publish_at ? ` (${fbRes.publish_at})` : ""
                                  }`
                                : `Thành công (${fbRes.publish_state}) · Post ID: ${fbRes.fb_post_id || ""}`}
                          </span>
                          {fbRes.url && (
                            <a
                              href={fbRes.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 underline"
                            >
                              Mở bài viết <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                        {Array.isArray(fbRes.warnings) && fbRes.warnings.length > 0 && (
                          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-[11px] opacity-90">
                            {fbRes.warnings.map((w, idx) => (
                              <li key={idx}>{w}</li>
                            ))}
                          </ul>
                        )}
                        {fbRes.first_comment?.note && (
                          <p className="mt-1 text-[11px] opacity-85">{fbRes.first_comment.note}</p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: PUBLISH HISTORY */}
      {tab === "history" && (
        <section className="space-y-2.5">
          {history.length === 0 ? (
            <div className="rounded-2xl border border-[#E6E3DC] bg-white p-12 text-center text-sm text-zinc-500">
              Chưa có nhật ký đăng bài nào cho kênh {channelName}.
            </div>
          ) : (
            history.map((h, i) => (
              <div
                key={`${h.timestamp}-${h.episode_id}-${i}`}
                className="flex flex-col justify-between gap-2 rounded-2xl border border-[#E6E3DC] bg-white p-4 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-zinc-900">{h.episode_id}</span>
                    <span className="text-zinc-400">·</span>
                    <span className="text-zinc-500">
                      {new Date(h.timestamp).toLocaleString("vi-VN")}
                    </span>
                    {h.scheduled_at && (
                      <span className="rounded bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
                        Hẹn: {formatSlot(h.scheduled_at).date} {formatSlot(h.scheduled_at).time}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {h.results &&
                    Object.entries(h.results).map(([plat, r]) =>
                      r.ok && r.url ? (
                        <a
                          key={plat}
                          href={r.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold uppercase text-emerald-800 hover:underline"
                        >
                          {plat} <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span
                          key={plat}
                          className="rounded-lg bg-rose-50 px-2.5 py-1 font-semibold uppercase text-rose-800"
                        >
                          {plat}: Lỗi
                        </span>
                      )
                    )}
                </div>
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
};
