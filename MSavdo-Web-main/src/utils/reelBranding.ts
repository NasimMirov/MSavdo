// M.Savdo promo on clips the server publishes to Instagram Reels and TikTok.
//
// server-assets/reel-promo.webm is a ready-made animation with transparency (720x720, 30 fps, ≈10 s), drawn by
// scripts/render-reel-promo.mjs. It has no window or background, only objects over the video: the logos of
// Chinese marketplaces on 3D tiles circle, merge and turn into the M.Savdo logo with msavdo.shop; a finger taps
// it, «Ищу товар…» is typed into a search field, floating 3D products pop in, then «Заказывайте товары из Китая
// легко!», and everything shrinks into a small logo badge. It is laid over the top of the 720x1280 clip in the
// same ffmpeg pass that makes the clip, so the video is encoded once. After the animation ends its last frame
// (the badge) stays to the end.
//
// Everything in it is drawn inside the area Reels and TikTok leave free: below the top bar (≈130 px)
// and far above the captions and the like/comment/share column at the bottom.
import fs from 'node:fs';

export type ReelBrandAssets = {
  /** VP9 video with an alpha channel, 720 px wide, put at the top-left corner of the clip. */
  promoVideo: string;
};

/** Checks that the promo file is there. Throws when it is not, so the clip goes without it. */
export async function findReelBrandAssets(promoVideo: string): Promise<ReelBrandAssets> {
  const stat = await fs.promises.stat(promoVideo).catch(() => null);
  if (!stat?.isFile() || stat.size === 0) throw new Error(`Нет файла анимации: ${promoVideo}`);
  return { promoVideo };
}

/**
 * Filter chain that lays the promo (input #1) over `[base]` and outputs `[v]`.
 * `eof_action=repeat` keeps the badge from the last frame for the rest of a longer clip;
 * the output still ends with the clip, never with the promo.
 */
/** Share of the clip width the promo takes: a little smaller than full width so it covers less of the product. */
export const REEL_PROMO_SCALE = 0.84;

export function reelBrandFilter(): string {
  // Scaled down around the top centre; the small top offset keeps it below the Reels/TikTok top bar as before.
  const width = Math.round(720 * REEL_PROMO_SCALE / 2) * 2;
  const x = (720 - width) / 2;
  const y = Math.round(130 * (1 - REEL_PROMO_SCALE));
  return `[1:v]scale=${width}:-2:flags=lanczos[promo];[base][promo]overlay=${x}:${y}:eof_action=repeat:format=auto,format=yuv420p[v]`;
}

/**
 * Renders the clip with the promo and, when that fails (file missing, ffmpeg error),
 * renders it without the promo and reports why through `warn`. A missing ffmpeg (ENOENT) is not retried.
 */
export async function renderBrandedOrPlain(options: {
  plainArgs: string[];
  /** Branded arguments, or null when the branding is turned off. */
  brandedArgs: () => Promise<string[] | null>;
  run: (args: string[]) => Promise<unknown>;
  /** Removes a half-written output before the second attempt. */
  cleanup: () => Promise<void>;
  warn: (message: string) => void;
}): Promise<{ branded: boolean }> {
  const reason = (error: unknown) => (error instanceof Error ? error.message : String(error)).slice(0, 300);
  let branded: string[] | null = null;
  try {
    branded = await options.brandedArgs();
  } catch (error) {
    options.warn(`overlay is not ready, the clip goes without it: ${reason(error)}`);
  }
  if (branded) {
    try {
      await options.run(branded);
      return { branded: true };
    } catch (error) {
      if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') throw error;
      options.warn(`ffmpeg failed with the overlay, the clip goes without it: ${reason(error)}`);
      await options.cleanup();
    }
  }
  await options.run(options.plainArgs);
  return { branded: false };
}

/**
 * Adds the promo to the arguments made by `reelFfmpegArgs`: the promo becomes input #1, the clip filter's `[v]`
 * output feeds the overlay, and the silent track (when there is one) moves to #2.
 * Encoding settings stay exactly as in `reelFfmpegArgs`.
 */
export function withReelBranding(args: string[], assets: ReelBrandAssets): string[] {
  const out = [...args];
  const inputAt = out.indexOf('-i');
  const filterAt = out.indexOf('-filter_complex');
  if (inputAt < 0 || filterAt < 0 || !out[filterAt + 1]?.endsWith('[v]')) {
    throw new Error('Неожиданные аргументы ffmpeg для ролика.');
  }
  out[filterAt + 1] = `${out[filterAt + 1].slice(0, -'[v]'.length)}[base];${reelBrandFilter()}`;
  for (let index = 0; index < out.length - 1; index += 1) {
    if (out[index] === '-map' && out[index + 1] === '1:a:0') out[index + 1] = '2:a:0';
  }
  // ffmpeg's own vp9 decoder ignores the alpha channel (the promo would cover the clip with a black box);
  // libvpx-vp9 keeps it. Without libvpx ffmpeg stops with an error and the clip goes without the promo.
  out.splice(inputAt + 2, 0, '-c:v', 'libvpx-vp9', '-i', assets.promoVideo);
  return out;
}
