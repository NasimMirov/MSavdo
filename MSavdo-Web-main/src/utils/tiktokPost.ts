// TikTok Direct Post helpers: how a video is cut into upload chunks, when the next post may go out
// (interval, daily cap, posting hours) and the caption. Kept free of server code so they can be tested.

const MB = 1024 * 1024;
/** TikTok takes a file up to 64 MB in one piece; a small server keeps at most ~20 MB in memory. */
export const TIKTOK_SINGLE_CHUNK_MAX = 20 * MB;
export const TIKTOK_CHUNK_SIZE = 10 * MB;
export const TIKTOK_CAPTION_MAX = 2200;
/** TikTok's own guidance: about 15 posts a day per account through the API. */
export const TIKTOK_DAILY_CAP_MAX = 15;
export const TIKTOK_PRIVACY_LEVELS = ['PUBLIC_TO_EVERYONE', 'MUTUAL_FOLLOW_FRIENDS', 'FOLLOWER_OF_CREATOR', 'SELF_ONLY'] as const;
export type TiktokPrivacyLevel = typeof TIKTOK_PRIVACY_LEVELS[number];

export type TiktokChunkPlan = {
  videoSize: number;
  chunkSize: number;
  totalChunks: number;
  /** Inclusive byte ranges, as they go into the Content-Range header. */
  chunks: Array<{ start: number; end: number }>;
};

/**
 * Upload plan by TikTok's rules: a small file goes whole; a larger one in equal chunks where the
 * last chunk also carries the remainder (total = floor(size / chunk)).
 */
export function tiktokChunkPlan(videoSize: number): TiktokChunkPlan {
  if (!Number.isSafeInteger(videoSize) || videoSize <= 0) throw new Error('Пустой файл видео.');
  if (videoSize <= TIKTOK_SINGLE_CHUNK_MAX) {
    return { videoSize, chunkSize: videoSize, totalChunks: 1, chunks: [{ start: 0, end: videoSize - 1 }] };
  }
  const chunkSize = TIKTOK_CHUNK_SIZE;
  const totalChunks = Math.floor(videoSize / chunkSize);
  const chunks = Array.from({ length: totalChunks }, (_, index) => ({
    start: index * chunkSize,
    end: index === totalChunks - 1 ? videoSize - 1 : (index + 1) * chunkSize - 1,
  }));
  return { videoSize, chunkSize, totalChunks, chunks };
}

export type TiktokSchedule = {
  /** Minutes between two posts. */
  intervalMinutes: number;
  /** Posts allowed in any 24 hours. */
  dailyCap: number;
  /** Posting hours in the shop's time zone: from startHour (inclusive) to endHour (exclusive). */
  startHour: number;
  endHour: number;
  /** Shop time zone as minutes east of UTC (Dushanbe: +300). */
  utcOffsetMinutes: number;
};

export const DEFAULT_TIKTOK_SCHEDULE: TiktokSchedule = { intervalMinutes: 90, dailyCap: 10, startHour: 9, endHour: 22, utcOffsetMinutes: 300 };

const clampInt = (value: unknown, min: number, max: number, fallback: number) => {
  const number = Math.round(Number(value));
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};

/** Settings from the admin form, made safe: TikTok's cap is never exceeded, the window is never empty. */
export function normalizeTiktokSchedule(input: Partial<Record<keyof TiktokSchedule, unknown>>): TiktokSchedule {
  const startHour = clampInt(input.startHour, 0, 23, DEFAULT_TIKTOK_SCHEDULE.startHour);
  let endHour = clampInt(input.endHour, 1, 24, DEFAULT_TIKTOK_SCHEDULE.endHour);
  if (endHour <= startHour) endHour = Math.min(24, startHour + 1);
  return {
    intervalMinutes: clampInt(input.intervalMinutes, 20, 24 * 60, DEFAULT_TIKTOK_SCHEDULE.intervalMinutes),
    dailyCap: clampInt(input.dailyCap, 1, TIKTOK_DAILY_CAP_MAX, DEFAULT_TIKTOK_SCHEDULE.dailyCap),
    startHour,
    endHour,
    utcOffsetMinutes: clampInt(input.utcOffsetMinutes, -12 * 60, 14 * 60, DEFAULT_TIKTOK_SCHEDULE.utcOffsetMinutes),
  };
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** Moves a moment into the posting hours: unchanged inside them, otherwise to the next opening. */
function intoWindow(time: number, schedule: TiktokSchedule): number {
  const offset = schedule.utcOffsetMinutes * 60_000;
  const local = time + offset;
  const dayStart = Math.floor(local / DAY) * DAY;
  const open = dayStart + schedule.startHour * HOUR;
  const close = dayStart + schedule.endHour * HOUR;
  if (local < open) return open - offset;
  if (local >= close) return open + DAY - offset;
  return time;
}

/**
 * Earliest moment the next post may start, given when earlier posts started:
 * not before `now`, `interval` after the last post, inside the posting hours,
 * and never more than `dailyCap` posts in any 24 hours.
 */
export function nextTiktokSlot(now: number, postedAt: number[], schedule: TiktokSchedule): number {
  const posts = postedAt.filter((time) => Number.isFinite(time)).sort((a, b) => a - b);
  const last = posts.length ? posts[posts.length - 1] : -Infinity;
  let slot = Math.max(now, last + schedule.intervalMinutes * 60_000);
  for (let guard = 0; guard < 64; guard += 1) {
    const inWindow = intoWindow(slot, schedule);
    const recent = posts.filter((time) => time > inWindow - DAY && time <= inWindow);
    if (recent.length < schedule.dailyCap) return inWindow;
    // Wait until enough of the last day's posts are older than 24 hours.
    slot = recent[recent.length - schedule.dailyCap] + DAY + 1000;
  }
  return slot;
}

/** Planned start times for the next `count` queued videos, assuming each one is posted on time. */
export function planTiktokQueue(now: number, postedAt: number[], count: number, schedule: TiktokSchedule): number[] {
  const posts = [...postedAt];
  const plan: number[] = [];
  for (let index = 0; index < count; index += 1) {
    const slot = nextTiktokSlot(now, posts, schedule);
    plan.push(slot);
    posts.push(slot);
  }
  return plan;
}

/** TikTok counts the title length in UTF-16 units, like JavaScript strings. */
export function trimTiktokCaption(text: string, max = TIKTOK_CAPTION_MAX): string {
  const clean = text.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (clean.length <= max) return clean;
  let cut = clean.slice(0, max);
  // Never leave half of a surrogate pair (an emoji) at the end.
  if (/[\uD800-\uDBFF]$/.test(cut)) cut = cut.slice(0, -1);
  return cut.trimEnd();
}

/** Default caption: title, price, a short description, where to order and a few tags. Links are not clickable on TikTok. */
export function defaultTiktokCaption(product: { id: number; title: string; description?: string | null; price_tjs?: number | null }, siteHost = 'msavdo.shop'): string {
  const description = String(product.description || '')
    .replace(/Ключевые слова для поиска:[\s\S]*$/i, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const shortDescription = description.length > 300 ? `${description.slice(0, 300).replace(/\s+\S*$/, '')}…` : description;
  const price = Number(product.price_tjs) > 0 ? `Цена: от ${Math.round(Number(product.price_tjs))} сомони` : '';
  return trimTiktokCaption([
    product.title.trim(),
    price,
    shortDescription,
    `Заказ на сайте ${siteHost} — товар №${product.id}`,
    '#msavdo #товары #Таджикистан #Душанбе',
  ].filter(Boolean).join('\n\n'));
}

export function isTiktokPrivacyLevel(value: unknown): value is TiktokPrivacyLevel {
  return typeof value === 'string' && (TIKTOK_PRIVACY_LEVELS as readonly string[]).includes(value);
}
