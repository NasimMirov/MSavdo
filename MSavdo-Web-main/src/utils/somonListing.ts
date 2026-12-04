// Somon.tj listing text and video rules (see the Somon.tj XML guide).

/** First line of every to-order listing: delivery from China, final price, free delivery to Bokhtar and Dushanbe. */
export const SOMON_ORDER_HEADER = 'Доставка 20-35 руз аз Хитой, Нархи охирон, Доставка бепул! То Бохтар ва Душанбе.';
/** Added for light to-order goods that can fly. */
export const SOMON_AIR_LINE = 'Авиа доставка 7-15 руз.';
/** Closing call to action: every listing carries the shop's WhatsApp button. */
export const SOMON_ORDER_FOOTER = 'Барои фармоиш ба WhatsApp нависед.';
/** Goods lighter than this (the heaviest variant) can go by air. */
export const SOMON_AIR_MAX_WEIGHT_KG = 5;
/** Somon allows 10 000 characters; the escaped text (&quot; etc.) must fit too. */
export const SOMON_DESCRIPTION_MAX = 8000;

export type SomonDescriptionInput = {
  /** Cleaned product description: plain text, no HTML. */
  body: string;
  title: string;
  /** 'stock' = in stock in Tajikistan; anything else = to order from China. */
  deliveryType: string | null | undefined;
  /** Weight of the heaviest variant in kg; 0 or unknown = no air line. */
  maxWeightKg: number | null | undefined;
};

export function isSomonAirEligible(maxWeightKg: number | null | undefined): boolean {
  const weight = Number(maxWeightKg);
  return Number.isFinite(weight) && weight > 0 && weight < SOMON_AIR_MAX_WEIGHT_KG;
}

/**
 * Description sent to Somon. To-order goods start with the delivery header (and the air line when light),
 * then the product description, then the WhatsApp call to action. In-stock goods keep only the description.
 */
export function buildSomonDescription(input: SomonDescriptionInput): string {
  const body = String(input.body || '').trim() || String(input.title || '').trim();
  if (input.deliveryType === 'stock') return body.slice(0, SOMON_DESCRIPTION_MAX);
  const header = [SOMON_ORDER_HEADER];
  if (isSomonAirEligible(input.maxWeightKg)) header.push(SOMON_AIR_LINE);
  const head = header.join('\n');
  const room = SOMON_DESCRIPTION_MAX - head.length - SOMON_ORDER_FOOTER.length - 4;
  return [head, body.slice(0, Math.max(0, room)).trim(), SOMON_ORDER_FOOTER].filter(Boolean).join('\n\n');
}

const YOUTUBE_URL = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?|shorts\/|embed\/)|youtu\.be\/)/i;

export function isYoutubeUrl(url: string): boolean {
  return YOUTUBE_URL.test(String(url || '').trim());
}

/**
 * Somon tag for a video: `<video_link>` for YouTube, `<video_upload_by_URL>` for a direct file (.mp4 etc.).
 * `override` (env SOMON_VIDEO_TAG) replaces the file tag; YouTube always uses `video_link`.
 */
export function somonVideoTag(url: string, override = ''): string {
  if (isYoutubeUrl(url)) return 'video_link';
  return /^[a-z][a-z0-9_]*$/i.test(override) ? override : 'video_upload_by_URL';
}

/** Normalises a YouTube link to the `watch?v=` form shown in the Somon guide; '' when it is not YouTube. */
export function somonYoutubeWatchUrl(url: string): string {
  const raw = String(url || '').trim();
  if (!isYoutubeUrl(raw)) return '';
  const match = raw.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
  return match ? `https://www.youtube.com/watch?v=${match[1]}` : '';
}
