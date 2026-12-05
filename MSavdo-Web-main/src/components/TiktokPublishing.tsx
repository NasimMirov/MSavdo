import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Copy, ExternalLink, Loader2, Music2, Pause, Play, Settings2, X } from 'lucide-react';
import { apiFetch } from '../api';
import { useBackButtonClose } from '../utils/historyLayers';

export type TiktokPostStatus = 'queued' | 'rendering' | 'uploading' | 'processing' | 'published' | 'failed' | 'uncertain' | 'cancelled';
export const TIKTOK_WORKING: TiktokPostStatus[] = ['queued', 'rendering', 'uploading', 'processing'];

export interface TiktokVideoState { status: TiktokPostStatus; error: string | null; link: string | null; updated_at: number }

interface TiktokQueueItem {
  id: number;
  product_id: number;
  source_url: string;
  status: TiktokPostStatus;
  privacy_level: string;
  error: string | null;
  title: string;
  image: string;
  updated_at: number;
  planned_at?: number | null;
  posted_at?: number | null;
  link?: string | null;
}

export interface TiktokStatus {
  configured: boolean;
  connected: boolean;
  client_key: string;
  has_secret: boolean;
  redirect_uri: string;
  account: { nickname: string; username: string; avatar: string };
  auth_error: string | null;
  paused: boolean;
  blocked_until: number | null;
  block_reason: string | null;
  schedule: { interval_minutes: number; daily_cap: number; start_hour: number; end_hour: number };
  posted_24h: number;
  next_slot: number | null;
  queue: TiktokQueueItem[];
  recent: TiktokQueueItem[];
}

interface CreatorInfo {
  nickname: string;
  username: string;
  avatar: string;
  privacy_level_options: string[];
  comment_disabled: boolean;
  duet_disabled: boolean;
  stitch_disabled: boolean;
  max_video_post_duration_sec: number;
}

export const TIKTOK_STATUS_LABEL: Record<TiktokPostStatus, string> = {
  queued: 'В очереди TikTok',
  rendering: 'Собираем ролик для TikTok',
  uploading: 'Загружаем в TikTok',
  processing: 'TikTok обрабатывает видео',
  published: 'Опубликовано в TikTok',
  failed: 'TikTok: не вышло',
  uncertain: 'TikTok: результат неизвестен',
  cancelled: 'Снято с очереди',
};

const PRIVACY_LABEL: Record<string, string> = {
  PUBLIC_TO_EVERYONE: 'Все',
  MUTUAL_FOLLOW_FRIENDS: 'Друзья (взаимные подписки)',
  FOLLOWER_OF_CREATOR: 'Подписчики',
  SELF_ONLY: 'Только я',
};

const MUSIC_USAGE_URL = 'https://www.tiktok.com/legal/page/global/music-usage-confirmation/en';
const BRANDED_POLICY_URL = 'https://www.tiktok.com/legal/page/global/bc-policy/en';

async function readJson(response: Response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
  return data;
}

/** "сегодня в 14:30", "завтра в 09:00" or a date: the admin sees when a video will go out. */
export function formatPlannedTime(time: number, now = Date.now()): string {
  if (time <= now + 60_000) return 'в ближайшие минуты';
  // The posting hours are set in Dushanbe time (UTC+5, no daylight saving), whatever the admin's computer says.
  const zone = { timeZone: 'Asia/Dushanbe' } as const;
  const clock = new Date(time).toLocaleTimeString('ru-RU', { ...zone, hour: '2-digit', minute: '2-digit' });
  const dushanbeDay = (value: number) => Math.floor((value + 5 * 3_600_000) / 86_400_000);
  const days = dushanbeDay(time) - dushanbeDay(now);
  if (days === 0) return `сегодня в ${clock}`;
  if (days === 1) return `завтра в ${clock}`;
  return `${new Date(time).toLocaleDateString('ru-RU', { ...zone, day: 'numeric', month: 'long' })} в ${clock}`;
}

function Avatar({ src, name }: { src: string; name: string }) {
  return src
    ? <img src={src} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-white" />
    : <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">{(name || 'T').slice(0, 1).toUpperCase()}</span>;
}

const field = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-slate-500 focus:outline-none';

/** Connection, schedule and queue of TikTok posts. */
export function TiktokPanel({ status, onChanged, notice }: { status: TiktokStatus | null; onChanged: () => void; notice: { ok: boolean; text: string } | null }) {
  const [clientKey, setClientKey] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [schedule, setSchedule] = useState(status?.schedule || null);
  const [showSetup, setShowSetup] = useState(false);
  const [showRecent, setShowRecent] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { if (status) setClientKey(status.client_key); }, [status?.client_key]);
  useEffect(() => { if (status) setSchedule(status.schedule); }, [status?.schedule.interval_minutes, status?.schedule.daily_cap, status?.schedule.start_hour, status?.schedule.end_hour]);

  if (!status) return null;
  const needsSetup = !status.configured || showSetup;

  const run = async (key: string, action: () => Promise<void>) => {
    setBusy(key);
    setError('');
    try {
      await action();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Ошибка TikTok.');
    } finally {
      setBusy('');
    }
  };

  const saveSettings = (body: Record<string, unknown>) => run('settings', async () => {
    await readJson(await apiFetch('/api/admin/tiktok/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }));
    setClientSecret('');
    onChanged();
  });

  const connect = () => run('connect', async () => {
    const data = await readJson(await apiFetch('/api/admin/tiktok/connect', { method: 'POST' }));
    window.location.assign(data.url);
  });

  const disconnect = () => {
    if (!window.confirm('Отключить TikTok? Видео в очереди останутся и пойдут после нового подключения.')) return;
    void run('disconnect', async () => {
      await readJson(await apiFetch('/api/admin/tiktok/disconnect', { method: 'POST' }));
      onChanged();
    });
  };

  const cancel = (item: TiktokQueueItem) => run(`cancel-${item.id}`, async () => {
    await readJson(await apiFetch(`/api/admin/tiktok/posts/${item.id}`, { method: 'DELETE' }));
    onChanged();
  });

  const scheduleChanged = schedule && (schedule.interval_minutes !== status.schedule.interval_minutes || schedule.daily_cap !== status.schedule.daily_cap
    || schedule.start_hour !== status.schedule.start_hour || schedule.end_hour !== status.schedule.end_hour);
  const queued = status.queue;
  const capReached = status.posted_24h >= status.schedule.daily_cap;

  return <section className="rounded-2xl border border-slate-200 bg-white" aria-label="Публикация в TikTok">
    <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-3.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white shadow-[2px_2px_0_#25f4ee,-2px_-2px_0_#fe2c55]"><Music2 className="h-4 w-4" /></span>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-extrabold text-slate-900">TikTok</h3>
        <p className="text-[11px] text-slate-500">
          {status.connected
            ? `Подключён${status.account.nickname ? `: ${status.account.nickname}` : ''}${status.account.username ? ` (@${status.account.username})` : ''}`
            : status.configured ? 'Ключи сохранены, аккаунт не подключён' : 'Не настроен'}
        </p>
      </div>
      {status.connected && <Avatar src={status.account.avatar} name={status.account.nickname} />}
      {status.configured && !status.connected && <button type="button" disabled={busy === 'connect'} onClick={() => void connect()} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-slate-800 disabled:opacity-50">
        {busy === 'connect' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Подключить TikTok
      </button>}
      {status.configured && <button type="button" onClick={() => setShowSetup((value) => !value)} aria-expanded={showSetup} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800">
        <Settings2 className="h-3.5 w-3.5" />Ключи
      </button>}
      {status.connected && <button type="button" disabled={busy === 'disconnect'} onClick={disconnect} className="rounded-lg px-2 py-1.5 text-[11px] font-semibold text-slate-400 hover:bg-red-50 hover:text-red-700 disabled:opacity-50">Отключить</button>}
    </div>

    <div className="space-y-3 p-3.5">
      {notice && <p role="status" className={`rounded-lg p-2.5 text-xs ${notice.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>{notice.text}</p>}
      {status.auth_error && <div className="flex flex-wrap items-center gap-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900">
        <AlertTriangle className="h-4 w-4 shrink-0" /><span className="flex-1">{status.auth_error}</span>
        <button type="button" onClick={() => void connect()} className="rounded-lg bg-amber-900 px-2.5 py-1.5 text-[11px] font-bold text-white">Подключить заново</button>
      </div>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">{error}</p>}

      {needsSetup && <div className="grid gap-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 lg:grid-cols-[1fr_minmax(0,320px)]">
        <ol className="list-decimal space-y-1 pl-4 leading-relaxed">
          <li>Создайте приложение на developers.tiktok.com и добавьте продукты Login Kit и Content Posting API с включённым Direct Post.</li>
          <li>Разрешения: <b>user.info.basic</b> и <b>video.publish</b>.</li>
          <li>В Login Kit укажите адрес возврата:
            <span className="mt-1 flex items-center gap-1.5">
              <code className="min-w-0 break-all rounded bg-white px-1.5 py-0.5 text-[11px] ring-1 ring-slate-200">{status.redirect_uri}</code>
              <button type="button" title="Скопировать" onClick={() => void navigator.clipboard?.writeText(status.redirect_uri)} className="rounded p-1 text-slate-500 hover:bg-white hover:text-slate-900"><Copy className="h-3.5 w-3.5" /></button>
            </span>
          </li>
          <li>Сохраните здесь Client key и Client secret, затем нажмите «Подключить TikTok».</li>
          <li>Пока TikTok не проверил приложение, видео выходят только в закрытый аккаунт с доступом «Только я». После проверки — публично.</li>
        </ol>
        <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); void saveSettings({ client_key: clientKey, client_secret: clientSecret }); }}>
          <label className="block space-y-1"><span className="font-semibold">Client key</span><input value={clientKey} onChange={(event) => setClientKey(event.target.value)} autoComplete="off" className={field} /></label>
          <label className="block space-y-1"><span className="font-semibold">Client secret</span><input type="password" value={clientSecret} onChange={(event) => setClientSecret(event.target.value)} autoComplete="new-password" placeholder={status.has_secret ? 'Сохранён — введите, чтобы заменить' : ''} className={field} /></label>
          <button type="submit" disabled={busy === 'settings' || !clientKey.trim() || (!status.has_secret && !clientSecret.trim())} className="w-full rounded-lg bg-slate-900 px-3 py-2 font-bold text-white disabled:opacity-40">Сохранить ключи</button>
          {status.connected && <p className="text-[11px] text-slate-500">Новый Client key отключит текущий аккаунт.</p>}
        </form>
      </div>}

      {status.connected && schedule && <div className="flex flex-wrap items-end gap-3 text-xs">
        <label className="space-y-1"><span className="block font-semibold text-slate-600">Не чаще чем раз в</span>
          <select value={schedule.interval_minutes} onChange={(event) => setSchedule({ ...schedule, interval_minutes: Number(event.target.value) })} className={field}>
            {Array.from(new Set([30, 45, 60, 90, 120, 180, 240, schedule.interval_minutes])).sort((a, b) => a - b).map((minutes) => <option key={minutes} value={minutes}>{minutes < 60 ? `${minutes} мин` : `${minutes / 60} ч`.replace('.', ',')}</option>)}
          </select>
        </label>
        <label className="space-y-1"><span className="block font-semibold text-slate-600">В сутки до</span>
          <select value={schedule.daily_cap} onChange={(event) => setSchedule({ ...schedule, daily_cap: Number(event.target.value) })} className={field}>
            {Array.from({ length: 15 }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} видео</option>)}
          </select>
        </label>
        <label className="space-y-1"><span className="block font-semibold text-slate-600">С</span>
          <select value={schedule.start_hour} onChange={(event) => setSchedule({ ...schedule, start_hour: Number(event.target.value) })} className={field}>
            {Array.from({ length: 24 }, (_, hour) => <option key={hour} value={hour}>{String(hour).padStart(2, '0')}:00</option>)}
          </select>
        </label>
        <label className="space-y-1"><span className="block font-semibold text-slate-600">До</span>
          <select value={schedule.end_hour} onChange={(event) => setSchedule({ ...schedule, end_hour: Number(event.target.value) })} className={field}>
            {Array.from({ length: 24 }, (_, index) => index + 1).map((hour) => <option key={hour} value={hour} disabled={hour <= schedule.start_hour}>{String(hour).padStart(2, '0')}:00</option>)}
          </select>
        </label>
        {scheduleChanged && <button type="button" disabled={busy === 'settings'} onClick={() => void saveSettings({ schedule })} className="rounded-lg bg-slate-900 px-3 py-2 font-bold text-white disabled:opacity-40">Сохранить</button>}
        <button type="button" disabled={busy === 'settings'} onClick={() => void saveSettings({ paused: !status.paused })} className={`ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-bold ${status.paused ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'border border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
          {status.paused ? <><Play className="h-3.5 w-3.5" />Продолжить очередь</> : <><Pause className="h-3.5 w-3.5" />Пауза</>}
        </button>
      </div>}

      {status.connected && <p className="text-[11px] text-slate-500">
        За последние 24 часа: <b className={capReached ? 'text-amber-700' : 'text-slate-800'}>{status.posted_24h} из {status.schedule.daily_cap}</b>.
        {' '}TikTok разрешает около 15 публикаций в сутки на аккаунт, поэтому видео выходят по одному в указанные часы (время Душанбе).
        {status.paused && ' Очередь на паузе.'}
        {status.blocked_until && !status.paused && ` Очередь продолжится ${formatPlannedTime(status.blocked_until)}${status.block_reason ? `: ${status.block_reason}` : '.'}`}
      </p>}

      {queued.length > 0 && <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100">
        {queued.map((item) => <li key={item.id} className="flex items-center gap-2.5 p-2">
          {item.image ? <img src={item.image} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" /> : <span className="h-10 w-10 shrink-0 rounded-lg bg-slate-100" />}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-900">{item.title}</p>
            <p className="text-[11px] text-slate-500">
              {item.status === 'queued'
                ? (item.planned_at ? `Выйдет ${formatPlannedTime(item.planned_at)}` : status.paused ? 'Ждёт: очередь на паузе' : 'Ждёт своей очереди')
                : <span className="inline-flex items-center gap-1 text-sky-700"><Loader2 className="h-3 w-3 animate-spin" />{TIKTOK_STATUS_LABEL[item.status]}</span>}
              {' · '}{PRIVACY_LABEL[item.privacy_level] || item.privacy_level}
            </p>
            {item.status === 'queued' && item.error && <p className="text-[11px] text-amber-700">{item.error}</p>}
          </div>
          {item.status === 'queued' && <button type="button" title="Снять с очереди" disabled={busy === `cancel-${item.id}`} onClick={() => void cancel(item)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"><X className="h-4 w-4" /></button>}
        </li>)}
      </ul>}
      {status.connected && !queued.length && <p className="text-[11px] text-slate-500">Очередь пуста. Нажмите «В TikTok» под видео ниже.</p>}

      {status.recent.length > 0 && <div>
        <button type="button" onClick={() => setShowRecent((value) => !value)} aria-expanded={showRecent} className="text-[11px] font-semibold text-slate-500 hover:text-slate-800">
          {showRecent ? 'Скрыть последние публикации' : `Последние публикации (${status.recent.length})`}
        </button>
        {showRecent && <ul className="mt-2 space-y-1.5">
          {status.recent.map((item) => <li key={item.id} className="flex items-start gap-2 text-[11px]">
            {item.status === 'published' ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" /> : <AlertTriangle className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${item.status === 'cancelled' ? 'text-slate-400' : 'text-amber-600'}`} />}
            <span className="min-w-0 flex-1">
              <span className="font-semibold text-slate-800">{item.title}</span>{' — '}{TIKTOK_STATUS_LABEL[item.status]}
              {item.error && item.status !== 'published' && <span className="block text-slate-500">{item.error}</span>}
            </span>
            {item.link && <a href={item.link} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 font-semibold text-slate-600 hover:underline">Открыть<ExternalLink className="h-3 w-3" /></a>}
          </li>)}
        </ul>}
      </div>}
    </div>
  </section>;
}

interface PostTarget { product_id: number; source_url: string; title: string; previouslyPublished: boolean }

/**
 * The form TikTok requires before every Direct Post: the account it goes to, who can see it
 * (chosen by hand, no default), interactions off by default, commercial content disclosure
 * and the consent declaration.
 */
export function TiktokPostDialog({ target, preview, nextSlot, onClose, onQueued }: {
  target: PostTarget;
  preview: React.ReactNode;
  nextSlot: number | null;
  onClose: () => void;
  onQueued: (state: TiktokVideoState) => void;
}) {
  const [creator, setCreator] = useState<CreatorInfo | null>(null);
  const [loadError, setLoadError] = useState('');
  const [caption, setCaption] = useState('');
  const [privacy, setPrivacy] = useState('');
  const [allowComment, setAllowComment] = useState(false);
  const [allowDuet, setAllowDuet] = useState(false);
  const [allowStitch, setAllowStitch] = useState(false);
  const [disclose, setDisclose] = useState(false);
  const [brandOrganic, setBrandOrganic] = useState(false);
  const [brandContent, setBrandContent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    apiFetch(`/api/admin/tiktok/compose?product_id=${target.product_id}`)
      .then(readJson)
      .then((data) => {
        if (!alive) return;
        setCreator(data.creator);
        setCaption(String(data.caption || ''));
      })
      .catch((composeError) => { if (alive) setLoadError(composeError instanceof Error ? composeError.message : 'TikTok недоступен.'); });
    return () => { alive = false; };
  }, [target.product_id]);

  useBackButtonClose(true, () => { if (!submitting) onClose(); });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !submitting) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, submitting]);

  // Branded content cannot be private: "Только я" is switched off for it.
  useEffect(() => { if (brandContent && privacy === 'SELF_ONLY') setPrivacy(''); }, [brandContent, privacy]);

  const disclosureLabel = useMemo(() => {
    if (!disclose) return '';
    if (brandContent) return 'Видео будет помечено как «Платное партнёрство» (Paid partnership).';
    if (brandOrganic) return 'Видео будет помечено как «Рекламный контент» (Promotional content).';
    return '';
  }, [disclose, brandContent, brandOrganic]);

  const disclosureMissing = disclose && !brandOrganic && !brandContent;
  const canSubmit = Boolean(creator && privacy && caption.trim() && !disclosureMissing && !submitting);

  const submit = async () => {
    if (!canSubmit) return;
    if (target.previouslyPublished && !window.confirm('Это видео уже было в TikTok. Опубликовать его ещё раз?')) return;
    setSubmitting(true);
    setError('');
    try {
      const data = await readJson(await apiFetch('/api/admin/tiktok/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: target.product_id,
          source_url: target.source_url,
          caption,
          privacy_level: privacy,
          disable_comment: !allowComment,
          disable_duet: !allowDuet,
          disable_stitch: !allowStitch,
          disclose_commercial: disclose,
          brand_organic: disclose && brandOrganic,
          brand_content: disclose && brandContent,
          // The admin pressed the button right under TikTok's consent declaration.
          consent: true,
          force: target.previouslyPublished,
        }),
      }));
      onQueued(data.tiktok);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Не удалось поставить видео в очередь.');
      setSubmitting(false);
    }
  };

  const check = (label: string, checked: boolean, onChange: (value: boolean) => void, disabledByCreator: boolean) => <label className={`flex items-center gap-2 ${disabledByCreator ? 'cursor-not-allowed text-slate-400' : 'cursor-pointer text-slate-800'}`}>
    <input type="checkbox" checked={checked && !disabledByCreator} disabled={disabledByCreator} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 rounded border-slate-300 accent-slate-900" />
    {label}{disabledByCreator && <span className="text-[10px]">(выключено в настройках аккаунта)</span>}
  </label>;

  return <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={() => { if (!submitting) onClose(); }}>
    <div role="dialog" aria-modal="true" aria-labelledby="tiktok-post-title" onClick={(event) => event.stopPropagation()} className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
      <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 text-white shadow-[2px_2px_0_#25f4ee,-2px_-2px_0_#fe2c55]"><Music2 className="h-4 w-4" /></span>
        <h3 id="tiktok-post-title" className="min-w-0 flex-1 truncate text-sm font-extrabold text-slate-900">Публикация в TikTok</h3>
        <button type="button" onClick={onClose} disabled={submitting} aria-label="Закрыть" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-[200px_1fr]">
        <div className="space-y-2">
          <div className="mx-auto w-40 sm:w-full">{preview}</div>
          <p className="text-[11px] leading-snug text-slate-500">Так ролик будет выглядеть: вертикально 9:16.{creator ? ` Видео длиннее ${creator.max_video_post_duration_sec} с будет обрезано.` : ''}</p>
        </div>

        <div className="space-y-4 text-xs">
          {!creator && !loadError && <p className="flex items-center gap-2 text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Проверяем аккаунт TikTok…</p>}
          {loadError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{loadError}</p>}

          {creator && <>
            <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-2.5">
              <Avatar src={creator.avatar} name={creator.nickname} />
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500">Публикуется в аккаунт</p>
                <p className="truncate font-bold text-slate-900">{creator.nickname || 'TikTok'}{creator.username && <span className="font-normal text-slate-500"> @{creator.username}</span>}</p>
              </div>
            </div>

            <label className="block space-y-1">
              <span className="flex justify-between font-semibold text-slate-700">Подпись<span className={`font-normal ${caption.length > 2200 ? 'text-red-600' : 'text-slate-400'}`}>{caption.length} / 2200</span></span>
              <textarea value={caption} onChange={(event) => setCaption(event.target.value)} rows={6} maxLength={2200} className={`${field} resize-y leading-relaxed`} />
            </label>

            <label className="block space-y-1">
              <span className="font-semibold text-slate-700">Кто может смотреть это видео</span>
              <select value={privacy} onChange={(event) => setPrivacy(event.target.value)} className={`${field} ${privacy ? '' : 'text-slate-400'}`} required>
                <option value="" disabled>Выберите…</option>
                {creator.privacy_level_options.map((option) => <option key={option} value={option} disabled={brandContent && option === 'SELF_ONLY'} className="text-slate-900">
                  {PRIVACY_LABEL[option] || option}{brandContent && option === 'SELF_ONLY' ? ' — недоступно для брендированного контента' : ''}
                </option>)}
              </select>
            </label>

            <fieldset className="space-y-1.5">
              <legend className="mb-1 font-semibold text-slate-700">Разрешить пользователям</legend>
              <div className="flex flex-wrap gap-x-5 gap-y-1.5">
                {check('Комментарии', allowComment, setAllowComment, creator.comment_disabled)}
                {check('Дуэт', allowDuet, setAllowDuet, creator.duet_disabled)}
                {check('Стежок (Stitch)', allowStitch, setAllowStitch, creator.stitch_disabled)}
              </div>
            </fieldset>

            <fieldset className="space-y-2 rounded-xl border border-slate-200 p-3">
              <label className="flex cursor-pointer items-start justify-between gap-3">
                <span>
                  <span className="block font-semibold text-slate-800">Раскрыть коммерческий характер видео</span>
                  <span className="text-[11px] text-slate-500">Включите, если видео продвигает товары, услуги или бренд.</span>
                </span>
                <input type="checkbox" role="switch" checked={disclose} onChange={(event) => { setDisclose(event.target.checked); if (!event.target.checked) { setBrandOrganic(false); setBrandContent(false); } }} className="mt-0.5 h-4 w-4 accent-slate-900" />
              </label>
              {disclose && <div className="space-y-2 border-t border-slate-100 pt-2">
                <label className="flex cursor-pointer items-start gap-2">
                  <input type="checkbox" checked={brandOrganic} onChange={(event) => setBrandOrganic(event.target.checked)} className="mt-0.5 h-4 w-4 accent-slate-900" />
                  <span><b>Ваш бренд</b><span className="block text-[11px] text-slate-500">Вы продвигаете себя или свой бизнес.</span></span>
                </label>
                <label className="flex cursor-pointer items-start gap-2">
                  <input type="checkbox" checked={brandContent} onChange={(event) => setBrandContent(event.target.checked)} className="mt-0.5 h-4 w-4 accent-slate-900" />
                  <span><b>Брендированный контент</b><span className="block text-[11px] text-slate-500">Вы продвигаете другой бренд или третье лицо.</span></span>
                </label>
                {disclosureMissing && <p className="text-[11px] font-semibold text-amber-700">Выберите хотя бы один вариант, чтобы опубликовать.</p>}
                {disclosureLabel && <p className="rounded-lg bg-slate-50 p-2 text-[11px] text-slate-700">{disclosureLabel}</p>}
              </div>}
            </fieldset>

            <p className="text-[11px] leading-relaxed text-slate-600">
              Публикуя, вы соглашаетесь с{' '}
              {brandContent && <><a href={BRANDED_POLICY_URL} target="_blank" rel="noreferrer" className="font-semibold underline">Политикой брендированного контента</a>{' и '}</>}
              <a href={MUSIC_USAGE_URL} target="_blank" rel="noreferrer" className="font-semibold underline">Подтверждением использования музыки</a> TikTok.
            </p>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Видео встанет в очередь и выйдет {nextSlot ? formatPlannedTime(nextSlot) : 'по расписанию'}. После загрузки TikTok обрабатывает его ещё несколько минут, прежде чем оно появится в профиле.
            </p>
          </>}

          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
        </div>
      </div>

      <div className="sticky bottom-0 flex justify-end gap-2 border-t border-slate-100 bg-white/95 px-4 py-3 backdrop-blur">
        <button type="button" onClick={onClose} disabled={submitting} className="rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100">Отмена</button>
        <button type="button" onClick={() => void submit()} disabled={!canSubmit} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40">
          {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}Опубликовать в TikTok
        </button>
      </div>
    </div>
  </div>;
}
