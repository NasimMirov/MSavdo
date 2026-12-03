import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink, Instagram, Loader2, Music2, Play, RefreshCw, Search } from 'lucide-react';
import { apiFetch } from '../api';
import { videoFit } from '../utils/videoFit';
import { AmbientBackdrop } from './VideoFeedParts';
import { TIKTOK_STATUS_LABEL, TIKTOK_WORKING, TiktokPanel, TiktokPostDialog } from './TiktokPublishing';
import type { TiktokStatus, TiktokVideoState } from './TiktokPublishing';

type ReelStatus = 'queued' | 'rendering' | 'processing' | 'published' | 'failed' | 'uncertain';

interface ReelVideo {
  product_id: number;
  title: string;
  image: string;
  source_url: string;
  video_index: number;
  video_count: number;
  preview_url: string;
  reel: { status: ReelStatus; permalink: string | null; error: string | null; updated_at: number } | null;
  tiktok: TiktokVideoState | null;
}

const PAGE_SIZE = 12;
const WORKING: ReelStatus[] = ['queued', 'rendering', 'processing'];
const WORKING_LABEL: Record<string, string> = {
  queued: 'В очереди',
  rendering: 'Собираем ролик 9:16',
  processing: 'Instagram обрабатывает видео',
};

/** Preview framed exactly like the Reel: 9:16, the video zoomed the same way as in the feed. */
function ReelPreview({ item }: { item: ReelVideo }) {
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [playing, setPlaying] = useState(false);
  const fit = size ? videoFit(size.width, size.height, 720, 1280) : null;

  const toggle = () => {
    if (!video) return;
    if (video.paused) {
      // Only one preview plays at a time.
      document.querySelectorAll<HTMLVideoElement>('video[data-reel-preview]').forEach((other) => { if (other !== video) other.pause(); });
      void video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  };

  return <button type="button" onClick={toggle} aria-label={playing ? 'Пауза' : 'Смотреть видео'} className="group relative block aspect-[9/16] w-full overflow-hidden rounded-xl bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
    {fit && !fit.fills && <AmbientBackdrop video={video} poster={item.image || undefined} active={playing} />}
    <video
      ref={setVideo}
      data-reel-preview
      src={item.preview_url}
      poster={item.image || undefined}
      preload="metadata"
      muted
      loop
      playsInline
      onLoadedMetadata={(event) => setSize({ width: event.currentTarget.videoWidth, height: event.currentTarget.videoHeight })}
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      className="absolute inset-0 h-full w-full object-contain transition-transform duration-500"
      style={fit ? { transform: `scale(${fit.scale})` } : undefined}
    />
    {!playing && <span className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors group-hover:bg-black/25">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur"><Play className="ml-0.5 h-5 w-5 fill-current" /></span>
    </span>}
    {item.video_count > 1 && <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold text-white">Видео {item.video_index + 1} из {item.video_count}</span>}
  </button>;
}

/** TikTok line of a card: where the video is, and the button that opens TikTok's post form. */
function TiktokCardLine({ item, ready, onTiktok }: { item: ReelVideo; ready: boolean; onTiktok: (item: ReelVideo) => void }) {
  const state = item.tiktok;
  const status = state?.status;
  const working = status ? TIKTOK_WORKING.includes(status) : false;
  if (working) return <p className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-2 text-[11px] font-semibold text-slate-700">
    {status === 'queued' ? <Music2 className="h-3.5 w-3.5 shrink-0" /> : <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />}{TIKTOK_STATUS_LABEL[status!]}
  </p>;
  return <div className="space-y-1.5">
    {status === 'published' && <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-bold text-slate-900">
      <span className="inline-flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />В TikTok</span>
      {state?.link && <a href={state.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:underline">Открыть<ExternalLink className="h-3 w-3" /></a>}
    </p>}
    {(status === 'failed' || status === 'uncertain') && state?.error && <p className={`flex gap-1.5 rounded-lg px-2.5 py-2 text-[11px] leading-snug ${status === 'uncertain' ? 'bg-amber-50 text-amber-900' : 'bg-red-50 text-red-700'}`}>
      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span className="break-words">TikTok: {state.error}</span>
    </p>}
    {status === 'published' || status === 'uncertain'
      ? <button type="button" disabled={!ready} onClick={() => onTiktok(item)} className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 disabled:opacity-40">
        {status === 'uncertain' ? 'Видео нет в TikTok — опубликовать снова' : 'В TikTok ещё раз'}
      </button>
      : <button type="button" disabled={!ready} onClick={() => onTiktok(item)} title={ready ? undefined : 'Сначала подключите TikTok вверху страницы'} className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-3 py-2.5 text-xs font-extrabold text-white shadow-[2px_2px_0_#25f4ee,-1px_-1px_0_#fe2c55] transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-30 disabled:shadow-none">
        <Music2 className="h-3.5 w-3.5" />{status === 'failed' ? 'В TikTok снова' : 'В TikTok'}
      </button>}
  </div>;
}

function ReelCard({ item, configured, busy, onPublish, tiktokReady, onTiktok }: {
  item: ReelVideo;
  configured: boolean;
  busy: boolean;
  onPublish: (item: ReelVideo, force: boolean) => void;
  tiktokReady: boolean;
  onTiktok: (item: ReelVideo) => void;
}) {
  const status = item.reel?.status;
  const working = status ? WORKING.includes(status) : false;
  return <article className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-2.5">
    <ReelPreview item={item} />
    <a href={`/product/${item.product_id}`} target="_blank" rel="noreferrer" className="line-clamp-2 min-h-[2.5rem] text-xs font-bold leading-snug text-slate-900 hover:text-emerald-700">{item.title}</a>

    {working && <p className="flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-2 text-[11px] font-semibold text-sky-800">
      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />{WORKING_LABEL[status!]}
    </p>}

    {status === 'published' && <div className="space-y-1.5">
      <p className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700"><CheckCircle2 className="h-3.5 w-3.5" />Опубликовано</p>
      {item.reel?.permalink && <a href={item.reel.permalink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 underline-offset-2 hover:underline">
        Открыть в Instagram<ExternalLink className="h-3 w-3" />
      </a>}
    </div>}

    {(status === 'failed' || status === 'uncertain') && item.reel?.error && <p className={`flex gap-1.5 rounded-lg px-2.5 py-2 text-[11px] leading-snug ${status === 'uncertain' ? 'bg-amber-50 text-amber-900' : 'bg-red-50 text-red-700'}`}>
      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span className="break-words">{item.reel.error}</span>
    </p>}

    <div className="mt-auto">
      {!working && status !== 'published' && status !== 'uncertain' && <button
        type="button"
        disabled={!configured || busy}
        onClick={() => onPublish(item, false)}
        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-amber-500 px-3 py-2.5 text-xs font-extrabold text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Instagram className="h-3.5 w-3.5" />}
        {status === 'failed' ? 'Опубликовать снова' : 'Опубликовать в Instagram'}
      </button>}
      {status === 'uncertain' && <button type="button" disabled={!configured || busy} onClick={() => onPublish(item, true)} className="w-full rounded-xl border border-amber-300 px-3 py-2 text-[11px] font-bold text-amber-900 hover:bg-amber-50 disabled:opacity-40">
        Ролика нет в профиле — опубликовать снова
      </button>}
      {status === 'published' && <button type="button" disabled={!configured || busy} onClick={() => onPublish(item, true)} className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 disabled:opacity-40">
        Опубликовать ещё раз
      </button>}
    </div>
    <div className="border-t border-slate-100 pt-2.5"><TiktokCardLine item={item} ready={tiktokReady} onTiktok={onTiktok} /></div>
  </article>;
}

export const InstagramReelsAdmin: React.FC<{ onOpenSettings?: () => void }> = ({ onOpenSettings }) => {
  const [items, setItems] = useState<ReelVideo[]>([]);
  const [configured, setConfigured] = useState(true);
  const [pausedUntil, setPausedUntil] = useState<number | null>(null);
  const [filter, setFilter] = useState<'new' | 'published' | 'all'>('new');
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [tiktok, setTiktok] = useState<TiktokStatus | null>(null);
  const [tiktokTarget, setTiktokTarget] = useState<ReelVideo | null>(null);
  const [tiktokNotice, setTiktokNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const loadTiktok = useCallback(async () => {
    try {
      const response = await apiFetch('/api/admin/tiktok');
      if (response.ok) setTiktok(await response.json());
    } catch {
      // TikTok is optional: the Instagram part keeps working.
    }
  }, []);

  // Back from TikTok's sign-in page: say how it went and tidy the address bar.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const result = params.get('tiktok');
    if (!result) return;
    const reason = params.get('reason');
    setTiktokNotice(result === 'connected'
      ? { ok: true, text: 'TikTok подключён. Теперь нажимайте «В TikTok» под видео.' }
      : { ok: false, text: `TikTok не подключён${reason ? `: ${reason}` : '.'}` });
    params.delete('tiktok');
    params.delete('reason');
    const search = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`);
  }, []);

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const response = await apiFetch('/api/admin/instagram/reels');
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
      setItems(Array.isArray(data.items) ? data.items : []);
      setConfigured(data.configured !== false);
      setPausedUntil(typeof data.paused_until === 'number' ? data.paused_until : null);
      if (!quiet) setError('');
    } catch (loadError) {
      if (!quiet) setError(loadError instanceof Error ? `Не удалось загрузить видео: ${loadError.message}` : 'Не удалось загрузить видео.');
    } finally {
      if (!quiet) setLoading(false);
    }
    void loadTiktok();
  }, [loadTiktok]);

  useEffect(() => { void load(); }, [load]);

  // While a Reel is on its way, the statuses refresh by themselves.
  const anyWorking = items.some((item) => item.reel && WORKING.includes(item.reel.status));
  const tiktokBusy = Boolean(tiktok?.queue.some((post) => post.status !== 'queued'));
  useEffect(() => {
    if (!anyWorking && !tiktokBusy) return;
    const timer = window.setInterval(() => { void load(true); }, 8000);
    return () => window.clearInterval(timer);
  }, [anyWorking, tiktokBusy, load]);
  // Queued TikTok videos wait for their time slot: a slower check is enough.
  const tiktokWaiting = Boolean(tiktok?.queue.length) && !tiktokBusy;
  useEffect(() => {
    if (!tiktokWaiting) return;
    const timer = window.setInterval(() => { void load(true); }, 60_000);
    return () => window.clearInterval(timer);
  }, [tiktokWaiting, load]);

  const visible = useMemo(() => {
    const words = query.trim().toLowerCase();
    return items.filter((item) => {
      const published = item.reel?.status === 'published';
      if (filter === 'new' && published) return false;
      if (filter === 'published' && !published) return false;
      return !words || item.title.toLowerCase().includes(words) || String(item.product_id) === words;
    });
  }, [items, filter, query]);

  const publish = async (item: ReelVideo, force: boolean) => {
    if (force && !window.confirm(item.reel?.status === 'published'
      ? 'Это видео уже есть в Instagram. Опубликовать его ещё раз?'
      : 'Убедитесь, что ролика нет в профиле Instagram, иначе он выйдет дважды. Опубликовать снова?')) return;
    setBusyKey(item.source_url);
    setError('');
    try {
      const response = await apiFetch('/api/admin/instagram/reels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: item.product_id, source_url: item.source_url, force }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
      setItems((current) => current.map((entry) => entry.source_url === item.source_url ? { ...entry, reel: data.reel } : entry));
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : 'Не удалось поставить ролик в очередь.');
    } finally {
      setBusyKey(null);
    }
  };

  const publishedCount = items.filter((item) => item.reel?.status === 'published').length;
  const tiktokReady = Boolean(tiktok?.connected && !tiktok.auth_error);

  const tiktokQueued = (state: TiktokVideoState) => {
    const target = tiktokTarget;
    setTiktokTarget(null);
    if (!target) return;
    setItems((current) => current.map((entry) => entry.source_url === target.source_url ? { ...entry, tiktok: state } : entry));
    void loadTiktok();
  };

  return <section className="space-y-4 py-4">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="max-w-2xl">
        <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900"><Instagram className="h-4 w-4 text-pink-600" />Reels и TikTok</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          Сервер сам собирает вертикальный ролик 9:16 — так же, как видео выглядит в ленте сайта, — и публикует его с названием, ценой и ссылкой на товар. Скачивать ничего не нужно. Ролик длиннее 90 секунд обрезается. В TikTok видео встают в очередь и выходят по расписанию.
        </p>
      </div>
      <button type="button" disabled={loading} onClick={() => void load()} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold disabled:opacity-50">
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />Обновить
      </button>
    </header>

    {!configured && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
      Instagram не подключён. Укажите ID аккаунта и токен в разделе{' '}
      {onOpenSettings ? <button type="button" onClick={onOpenSettings} className="font-bold underline">Настройки</button> : 'Настройки'}.
    </p>}
    {pausedUntil && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
      Instagram временно ограничил публикации через API. Ролики из очереди пойдут после {new Date(pausedUntil).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}.
    </p>}
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>}

    <TiktokPanel status={tiktok} notice={tiktokNotice} onChanged={() => void loadTiktok()} />

    <div className="flex flex-wrap items-center gap-2">
      {([['new', 'Ещё не опубликованы'], ['published', `Опубликованы (${publishedCount})`], ['all', `Все (${items.length})`]] as const).map(([value, label]) => <button
        key={value}
        type="button"
        onClick={() => { setFilter(value); setShown(PAGE_SIZE); }}
        className={`rounded-full px-3 py-1.5 text-xs font-bold ${filter === value ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
      >{label}</button>)}
      <label className="relative ml-auto w-full sm:w-64">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input value={query} onChange={(event) => { setQuery(event.target.value); setShown(PAGE_SIZE); }} placeholder="Название или номер товара" className="w-full rounded-lg border border-slate-200 py-2 pl-8 pr-3 text-xs focus:border-slate-400 focus:outline-none" />
      </label>
    </div>

    {loading && !items.length && <p className="text-sm text-slate-500">Загрузка…</p>}
    {!loading && !visible.length && <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
      {items.length ? 'Под этот фильтр видео нет.' : 'У активных товаров пока нет видео, готовых к публикации. Видео появляются здесь через пару минут после импорта.'}
    </p>}

    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {visible.slice(0, shown).map((item) => <ReelCard key={item.source_url} item={item} configured={configured} busy={busyKey === item.source_url} onPublish={(entry, force) => void publish(entry, force)} tiktokReady={tiktokReady} onTiktok={setTiktokTarget} />)}
    </div>
    {visible.length > shown && <div className="flex justify-center">
      <button type="button" onClick={() => setShown((count) => count + PAGE_SIZE)} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
        Показать ещё ({visible.length - shown})
      </button>
    </div>}

    {tiktokTarget && <TiktokPostDialog
      target={{ product_id: tiktokTarget.product_id, source_url: tiktokTarget.source_url, title: tiktokTarget.title, previouslyPublished: tiktokTarget.tiktok?.status === 'published' || tiktokTarget.tiktok?.status === 'uncertain' }}
      preview={<ReelPreview item={tiktokTarget} />}
      nextSlot={tiktok?.next_slot ?? null}
      onClose={() => setTiktokTarget(null)}
      onQueued={tiktokQueued}
    />}
  </section>;
};
