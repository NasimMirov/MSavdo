// How much to enlarge a video in the feed, Reels-style.
// A video close to the screen shape fills it completely (a little of the edges is cut off).
// A wide or square video is zoomed in moderately so it looks bigger; the empty space
// around it is filled with a blurred copy of the picture.

/** Videos that need at most this much enlargement to fill the screen are filled. */
export const FILL_LIMIT = 1.35;
/** Zoom for wide and square videos: about two thirds of the picture stays visible. */
export const WIDE_ZOOM = 1.5;

export function videoFit(videoWidth: number, videoHeight: number, boxWidth: number, boxHeight: number): { scale: number; fills: boolean } {
  if (!(videoWidth > 0 && videoHeight > 0 && boxWidth > 0 && boxHeight > 0)) return { scale: 1, fills: false };
  const videoRatio = videoWidth / videoHeight;
  const boxRatio = boxWidth / boxHeight;
  // Enlargement from "whole video visible" to "screen fully covered".
  const coverScale = Math.max(videoRatio / boxRatio, boxRatio / videoRatio);
  if (coverScale <= FILL_LIMIT) return { scale: coverScale, fills: true };
  return { scale: WIDE_ZOOM, fills: false };
}

export function formatVideoTime(seconds: number): string {
  const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
