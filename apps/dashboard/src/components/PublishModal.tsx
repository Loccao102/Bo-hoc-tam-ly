"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, ExternalLink, Loader2, Send, Settings, X } from "lucide-react";
import { ALL_CHANNELS, type ChannelId } from "@/lib/types";

export interface ChannelPublishStatus {
  youtubeConnected: boolean;
  facebookConnected: boolean;
  tiktokConnected: boolean;
  fbPageId: string;
  tiktokName: string;
}

interface PublishModalProps {
  open: boolean;
  initialTab?: "publish" | "config";
  episodeId?: string | null;
  channel: ChannelId;
  onClose: () => void;
  onPublished?: () => void;
}

const CHANNEL_LABELS: Record<ChannelId, string> = Object.fromEntries(
  ALL_CHANNELS.map((c) => [c.id, c.name])
) as Record<ChannelId, string>;

const EMPTY_STATUS: ChannelPublishStatus = {
  youtubeConnected: false,
  facebookConnected: false,
  tiktokConnected: false,
  fbPageId: "",
  tiktokName: "",
};

function createEmptyStatuses(): Record<ChannelId, ChannelPublishStatus> {
  return Object.fromEntries(
    ALL_CHANNELS.map((c) => [c.id, { ...EMPTY_STATUS }])
  ) as Record<ChannelId, ChannelPublishStatus>;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  open,
  initialTab = "publish",
  episodeId,
  channel,
  onClose,
  onPublished,
}) => {
  const [tab, setTab] = useState<"publish" | "config">(initialTab);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [hasYtSecret, setHasYtSecret] = useState(false);
  const [hasTiktokApp, setHasTiktokApp] = useState(false);
  const [statuses, setStatuses] = useState<Record<ChannelId, ChannelPublishStatus>>(() =>
    createEmptyStatuses()
  );

  // Publish form state
  const [pubChannel, setPubChannel] = useState<ChannelId>(channel);
  const [useYoutube, setUseYoutube] = useState(true);
  const [useFacebook, setUseFacebook] = useState(true);
  const [useTiktok, setUseTiktok] = useState(false);
  const [tiktokMode, setTiktokMode] = useState<"inbox" | "direct">("inbox");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [privacy, setPrivacy] = useState<"public" | "unlisted" | "private">("private");
  const [scheduleLocal, setScheduleLocal] = useState("");
  const [postComment, setPostComment] = useState(false);
  const [dryRun, setDryRun] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    error?: string;
    results?: Record<string, { ok: boolean; url?: string; error?: string; dry_run?: boolean; note?: string }>;
  } | null>(null);

  // Config form state
  const [cfgChannel, setCfgChannel] = useState<ChannelId>(channel);
  const [ytSecretJson, setYtSecretJson] = useState("");
  const [fbPageId, setFbPageId] = useState("");
  const [fbPageToken, setFbPageToken] = useState("");
  const [ttClientKey, setTtClientKey] = useState("");
  const [ttClientSecret, setTtClientSecret] = useState("");
  const [ttRedirectUri, setTtRedirectUri] = useState("https://example.com/callback");
  const [ttCallbackUrl, setTtCallbackUrl] = useState("");
  const [cfgMsg, setCfgMsg] = useState<string | null>(null);
  const [authingYt, setAuthingYt] = useState(false);
  const [authingTt, setAuthingTt] = useState(false);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setResult(null);
    try {
      const qs = episodeId ? `?episodeId=${encodeURIComponent(episodeId)}` : "";
      const res = await fetch(`/api/local/publish${qs}`, { cache: "no-store" });
      const data = await res.json();
      setHasYtSecret(Boolean(data.hasYoutubeClientSecret));
      setHasTiktokApp(Boolean(data.hasTiktokApp));
      if (data.tiktokClientKey) setTtClientKey(data.tiktokClientKey);
      if (data.tiktokRedirectUri) setTtRedirectUri(data.tiktokRedirectUri);
      if (data.channels) {
        setStatuses({ ...createEmptyStatuses(), ...data.channels });
      }
      if (data.preview) {
        setPubChannel((data.preview.channel as ChannelId) || channel);
        setTitle(data.preview.title || "");
        setDescription(data.preview.description || "");
      }
    } finally {
      setLoading(false);
    }
  }, [episodeId, channel]);

  useEffect(() => {
    if (open) {
      setTab(episodeId ? initialTab : "config");
      setPubChannel(channel);
      setCfgChannel(channel);
      setCfgMsg(null);
      void loadStatus();
    }
  }, [open, initialTab, episodeId, channel, loadStatus]);

  useEffect(() => {
    setFbPageId(statuses[cfgChannel]?.fbPageId || "");
    setFbPageToken("");
  }, [cfgChannel, statuses]);

  if (!open) return null;

  const chStatus = statuses[pubChannel] || EMPTY_STATUS;

  const handlePublish = async () => {
    if (!episodeId) return;
    const platforms: string[] = [];
    if (useYoutube) platforms.push("youtube");
    if (useFacebook) platforms.push("facebook");
    if (useTiktok) platforms.push("tiktok");
    if (platforms.length === 0) return;

    setSubmitting(true);
    setResult(null);
    try {
      let publishAt: string | undefined;
      if (scheduleLocal) {
        const dt = new Date(scheduleLocal);
        if (!Number.isNaN(dt.getTime())) {
          publishAt = dt.toISOString();
        }
      }
      const res = await fetch("/api/local/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "publish",
          episodeId,
          channel: pubChannel,
          platforms,
          title,
          description,
          privacy,
          publishAt,
          postComment,
          tiktokMode,
          dryRun,
        }),
      });
      const data = await res.json();
      setResult(data);
      if (data.ok && !dryRun) {
        onPublished?.();
      }
    } catch (e: unknown) {
      setResult({ ok: false, error: e instanceof Error ? e.message : String(e) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveConfig = async () => {
    setCfgMsg(null);
    try {
      const res = await fetch("/api/local/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_config",
          channel: cfgChannel,
          youtubeClientSecret: ytSecretJson.trim() || undefined,
          fbPageId,
          fbPageToken: fbPageToken.trim() || undefined,
          tiktokClientKey: ttClientKey.trim() || undefined,
          tiktokClientSecret: ttClientSecret.trim() || undefined,
          tiktokRedirectUri: ttRedirectUri.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setCfgMsg(`Lỗi: ${data.error || "Không lưu được cấu hình"}`);
        return;
      }
      setHasYtSecret(Boolean(data.hasYoutubeClientSecret));
      setHasTiktokApp(Boolean(data.hasTiktokApp));
      if (data.channels) setStatuses({ ...createEmptyStatuses(), ...data.channels });
      setYtSecretJson("");
      setFbPageToken("");
      setTtClientSecret("");
      setCfgMsg(`Đã lưu cấu hình YT / FB / TikTok cho kênh ${CHANNEL_LABELS[cfgChannel]}!`);
    } catch (e: unknown) {
      setCfgMsg(`Lỗi: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const handleAuthYoutube = async () => {
    setAuthingYt(true);
    setCfgMsg("Đang mở trình duyệt đăng nhập YouTube OAuth...");
    try {
      if (ytSecretJson.trim()) {
        const saveRes = await fetch("/api/local/publish", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "save_config",
            channel: cfgChannel,
            youtubeClientSecret: ytSecretJson.trim(),
          }),
        });
        const saveData = await saveRes.json();
        if (!saveRes.ok || !saveData.ok) {
          setCfgMsg(`Lỗi JSON Client Secret: ${saveData.error || "File JSON không hợp lệ"}`);
          return;
        }
        setHasYtSecret(true);
        setYtSecretJson("");
      }
      const res = await fetch("/api/local/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "auth_youtube", channel: cfgChannel }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setCfgMsg(`Lỗi OAuth YouTube: ${data.error || "Thất bại"}`);
      } else {
        if (data.channels) setStatuses({ ...createEmptyStatuses(), ...data.channels });
        setCfgMsg(`Đã kết nối YouTube (${data.auth?.youtube_title || cfgChannel}) thành công!`);
      }
    } catch (e: unknown) {
      setCfgMsg(`Lỗi: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setAuthingYt(false);
    }
  };

  const handleAuthTiktok = async () => {
    setAuthingTt(true);
    setCfgMsg("Đang mở trình duyệt đăng nhập TikTok OAuth...");
    try {
      if (ttClientKey.trim() || ttClientSecret.trim()) {
        const saveRes = await fetch("/api/local/publish", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "save_config",
            channel: cfgChannel,
            tiktokClientKey: ttClientKey.trim() || undefined,
            tiktokClientSecret: ttClientSecret.trim() || undefined,
            tiktokRedirectUri: ttRedirectUri.trim() || undefined,
          }),
        });
        const saveData = await saveRes.json();
        if (!saveRes.ok || !saveData.ok) {
          setCfgMsg(`Lỗi lưu TikTok App: ${saveData.error || "Không hợp lệ"}`);
          return;
        }
        setHasTiktokApp(Boolean(saveData.hasTiktokApp));
        setTtClientSecret("");
      }
      const res = await fetch("/api/local/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "auth_tiktok", channel: cfgChannel }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setCfgMsg(`Lỗi OAuth TikTok: ${data.error || "Thất bại"}`);
      } else {
        setCfgMsg(
          "Đã mở trang đăng nhập TikTok! Sau khi bấm Cho phép, copy toàn bộ URL trên thanh địa chỉ trình duyệt rồi dán vào ô bên dưới → bấm 'Hoàn tất kết nối'."
        );
      }
    } catch (e: unknown) {
      setCfgMsg(`Lỗi: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setAuthingTt(false);
    }
  };

  const handleExchangeTiktok = async () => {
    if (!ttCallbackUrl.trim()) return;
    setAuthingTt(true);
    setCfgMsg("Đang xác nhận mã đăng nhập TikTok...");
    try {
      const res = await fetch("/api/local/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "exchange_tiktok",
          channel: cfgChannel,
          callbackUrl: ttCallbackUrl.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setCfgMsg(`Lỗi xác nhận TikTok: ${data.error || "Thất bại"}`);
      } else {
        if (data.channels) setStatuses({ ...createEmptyStatuses(), ...data.channels });
        setTtCallbackUrl("");
        setCfgMsg(`Đã kết nối TikTok (${data.auth?.tiktok_name || cfgChannel}) thành công!`);
      }
    } catch (e: unknown) {
      setCfgMsg(`Lỗi: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setAuthingTt(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E2DFD7] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2DFD7] px-5 py-4">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-bold text-zinc-900">
              {episodeId ? `Đăng tự động · ${episodeId}` : "Kết nối kênh (YouTube · Facebook · TikTok)"}
            </h3>
            <div className="flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 text-xs font-semibold">
              {episodeId && (
                <button
                  onClick={() => setTab("publish")}
                  className={`rounded-md px-2.5 py-1 transition ${
                    tab === "publish" ? "bg-white text-zinc-900 shadow-xs" : "text-zinc-500"
                  }`}
                >
                  Đăng / Lên lịch
                </button>
              )}
              <button
                onClick={() => setTab("config")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition ${
                  tab === "config" ? "bg-white text-zinc-900 shadow-xs" : "text-zinc-500"
                }`}
              >
                <Settings className="h-3.5 w-3.5" />
                Kết nối kênh
              </button>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-zinc-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Đang tải thông tin tập & trạng thái kết nối...
            </div>
          ) : tab === "publish" && episodeId ? (
            <>
              {/* Platform toggles */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-200 p-3 hover:bg-zinc-50">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={useYoutube}
                      onChange={(e) => setUseYoutube(e.target.checked)}
                      className="h-4 w-4 rounded accent-rose-600"
                    />
                    <div>
                      <div className="font-semibold text-zinc-900">YouTube</div>
                      <div className="text-[11px] text-zinc-500">
                        {chStatus.youtubeConnected ? "Đã kết nối" : "Chưa OAuth"}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      chStatus.youtubeConnected ? "bg-emerald-500" : "bg-amber-400"
                    }`}
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-200 p-3 hover:bg-zinc-50">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={useFacebook}
                      onChange={(e) => setUseFacebook(e.target.checked)}
                      className="h-4 w-4 rounded accent-blue-600"
                    />
                    <div>
                      <div className="font-semibold text-zinc-900">Facebook Reels</div>
                      <div className="text-[11px] text-zinc-500">
                        {chStatus.facebookConnected ? `Page ${chStatus.fbPageId.slice(0, 8)}...` : "Chưa có Token"}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      chStatus.facebookConnected ? "bg-emerald-500" : "bg-amber-400"
                    }`}
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-zinc-200 p-3 hover:bg-zinc-50">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={useTiktok}
                      onChange={(e) => setUseTiktok(e.target.checked)}
                      className="h-4 w-4 rounded accent-zinc-900"
                    />
                    <div>
                      <div className="font-semibold text-zinc-900">TikTok</div>
                      <div className="text-[11px] text-zinc-500">
                        {chStatus.tiktokConnected ? chStatus.tiktokName || "Đã kết nối" : "Chưa OAuth"}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      chStatus.tiktokConnected ? "bg-emerald-500" : "bg-amber-400"
                    }`}
                  />
                </label>
              </div>

              {useTiktok && (
                <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-zinc-700">Chế độ đẩy TikTok:</span>
                  <select
                    value={tiktokMode}
                    onChange={(e) => setTiktokMode(e.target.value as "inbox" | "direct")}
                    className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-900"
                  >
                    <option value="inbox">Đẩy vào Drafts / Inbox (chạy ngay không cần Audit)</option>
                    <option value="direct">Đăng thẳng (Direct Post)</option>
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-600">Tiêu đề YouTube (tối đa 100 ký tự)</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={100}
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-600">
                  Caption &amp; Hashtag (dùng cho YT Description, FB Reels &amp; TikTok)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2 font-mono text-xs text-zinc-800 focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-600">Chế độ YouTube</label>
                  <select
                    value={privacy}
                    onChange={(e) => setPrivacy(e.target.value as "public" | "unlisted" | "private")}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
                  >
                    <option value="private">Private (Riêng tư / Duyệt tay)</option>
                    <option value="unlisted">Unlisted (Không công khai)</option>
                    <option value="public">Public (Công khai ngay)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-zinc-600">
                    Lên lịch đăng YT/FB (để trống = đăng ngay)
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduleLocal}
                    onChange={(e) => setScheduleLocal(e.target.value)}
                    className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 text-xs text-zinc-700">
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={postComment}
                    onChange={(e) => setPostComment(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  Tự bình luận đầu tiên trên YouTube
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={dryRun}
                    onChange={(e) => setDryRun(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  Chạy thử Dry-Run (không đẩy thật)
                </label>
              </div>

              {result && (
                <div
                  className={`rounded-xl border p-3 text-xs ${
                    result.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-rose-200 bg-rose-50 text-rose-900"
                  }`}
                >
                  {result.error && <div className="font-semibold">{result.error}</div>}
                  {result.results &&
                    Object.entries(result.results).map(([plat, r]) => (
                      <div key={plat} className="mt-1 flex items-center justify-between gap-2">
                        <span className="font-semibold uppercase">{plat}:</span>
                        {r.ok ? (
                          r.url ? (
                            <a
                              href={r.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 underline"
                            >
                              {r.note || r.url} <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span>Dry-run OK (sẵn sàng đẩy thật)</span>
                          )
                        ) : (
                          <span className="text-rose-700">{r.error}</span>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </>
          ) : (
            /* Config Tab */
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {ALL_CHANNELS.filter((ch) => ch.id !== "mindbull").map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => setCfgChannel(ch.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                      cfgChannel === ch.id
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${ch.dotColor}`} />
                    {ch.name}
                  </button>
                ))}
              </div>

              {/* 1. YouTube */}
              <div className="space-y-3 rounded-xl border border-zinc-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-zinc-900">1. YouTube Data API v3 (OAuth 2.0)</div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      statuses[cfgChannel]?.youtubeConnected
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {statuses[cfgChannel]?.youtubeConnected ? "Đã kết nối" : "Chưa đăng nhập"}
                  </span>
                </div>
                <textarea
                  value={ytSecretJson}
                  onChange={(e) => setYtSecretJson(e.target.value)}
                  rows={2}
                  placeholder={
                    hasYtSecret
                      ? "Đã có youtube_client_secret.json (dán lại nếu muốn thay mới)"
                      : "Dán nội dung file client_secret_*.json từ Google Cloud Console..."
                  }
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2 font-mono text-xs"
                />
                <button
                  onClick={() => void handleAuthYoutube()}
                  disabled={authingYt}
                  className="inline-flex h-9 items-center gap-2 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  {authingYt ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                  Đăng nhập YouTube · {CHANNEL_LABELS[cfgChannel]}
                </button>
              </div>

              {/* 2. Facebook */}
              <div className="space-y-3 rounded-xl border border-zinc-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-zinc-900">2. Facebook Fanpage Reels (Meta Graph API)</div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      statuses[cfgChannel]?.facebookConnected
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {statuses[cfgChannel]?.facebookConnected ? "Đã kết nối" : "Chưa cấu hình"}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={fbPageId}
                    onChange={(e) => setFbPageId(e.target.value)}
                    placeholder="Facebook Page ID"
                    className="rounded-xl border border-zinc-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="password"
                    value={fbPageToken}
                    onChange={(e) => setFbPageToken(e.target.value)}
                    placeholder="Page Access Token (để trống = giữ cũ)"
                    className="rounded-xl border border-zinc-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {/* 3. TikTok */}
              <div className="space-y-3 rounded-xl border border-zinc-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-zinc-900">3. TikTok Content Posting API v2 (OAuth 2.0)</div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      statuses[cfgChannel]?.tiktokConnected
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {statuses[cfgChannel]?.tiktokConnected
                      ? `Đã kết nối (${statuses[cfgChannel]?.tiktokName || "TikTok"})`
                      : "Chưa đăng nhập"}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={ttClientKey}
                    onChange={(e) => setTtClientKey(e.target.value)}
                    placeholder={`TikTok Client Key (dùng chung ${ALL_CHANNELS.length} kênh)`}
                    className="rounded-xl border border-zinc-300 px-3 py-2 font-mono text-xs"
                  />
                  <input
                    type="password"
                    value={ttClientSecret}
                    onChange={(e) => setTtClientSecret(e.target.value)}
                    placeholder={hasTiktokApp ? "Client Secret đã lưu (để trống = giữ cũ)" : "TikTok Client Secret"}
                    className="rounded-xl border border-zinc-300 px-3 py-2 font-mono text-xs"
                  />
                </div>
                <input
                  value={ttRedirectUri}
                  onChange={(e) => setTtRedirectUri(e.target.value)}
                  placeholder="Redirect URI HTTPS (khuyên dùng: https://example.com/callback)"
                  className="w-full rounded-xl border border-zinc-300 px-3 py-1.5 font-mono text-xs text-zinc-600"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => void handleAuthTiktok()}
                    disabled={authingTt}
                    className="inline-flex h-9 items-center gap-2 rounded-xl bg-zinc-950 px-3.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
                  >
                    {authingTt ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                    1. Mở trang đăng nhập TikTok
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    value={ttCallbackUrl}
                    onChange={(e) => setTtCallbackUrl(e.target.value)}
                    placeholder="2. Dán URL sau khi TikTok chuyển hướng (https://example.com/callback?code=...)"
                    className="flex-1 rounded-xl border border-zinc-300 px-3 py-1.5 font-mono text-xs"
                  />
                  <button
                    onClick={() => void handleExchangeTiktok()}
                    disabled={authingTt || !ttCallbackUrl.trim()}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Hoàn tất kết nối
                  </button>
                </div>
              </div>

              <p className="text-xs text-zinc-500">
                Mọi khóa lưu cục bộ trong <code className="rounded bg-zinc-100 px-1">secrets/publish/</code> (đã bị{" "}
                <code className="rounded bg-zinc-100 px-1">.gitignore</code> chặn). Xem hướng dẫn chi tiết tại{" "}
                <code className="rounded bg-zinc-100 px-1">docs/AUTO_PUBLISH_SETUP.md</code>.
              </p>

              {cfgMsg && <div className="rounded-xl bg-zinc-100 px-3 py-2 text-xs font-medium text-zinc-800">{cfgMsg}</div>}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[#E2DFD7] px-5 py-3.5">
          <button
            onClick={onClose}
            className="h-9 rounded-xl border border-zinc-300 px-4 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            Đóng
          </button>
          {tab === "publish" && episodeId ? (
            <button
              onClick={() => void handlePublish()}
              disabled={submitting || (!useYoutube && !useFacebook && !useTiktok)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-900 px-4 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
            >
              {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              {dryRun ? "Chạy thử Dry-Run" : scheduleLocal ? "Lên lịch đăng" : "Đăng ngay"}
            </button>
          ) : (
            <button
              onClick={() => void handleSaveConfig()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-900 px-4 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              Lưu cấu hình kênh
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
