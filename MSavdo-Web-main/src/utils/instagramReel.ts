// Vertical 9:16 Reel made from a product video, framed the same way as the video feed on the site:
// a video close to the screen shape fills the frame, a wide or square one is zoomed in
// and the space around it is filled with a blurred copy of the picture.
import { videoFit, WIDE_ZOOM } from './videoFit.js';

export const REEL_WIDTH = 720;
export const REEL_HEIGHT = 1280;
/** Instagram accepts Reels from 3 seconds; the Reels tab shows videos up to 90 seconds. */
export const REEL_MIN_SECONDS = 3;
export const REEL_MAX_SECONDS = 90;

export type ReelSourceInfo = {
  width: number;
  height: number;
  /** Rotation from the phone's metadata; ffmpeg turns the picture upright by itself. */
  rotation?: number;
  duration: number;
  hasAudio: boolean;
};

export type ReelLayout =
  | { fills: true }
  | { fills: false; width: number; height: number; cropWidth: number; cropHeight: number };

const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);

/** Picture size as it is shown, after turning a rotated phone video upright. */
export function uprightSize(info: Pick<ReelSourceInfo, 'width' | 'height' | 'rotation'>): { width: number; height: number } {
  const quarterTurn = Math.abs(Math.round((info.rotation || 0) / 90)) % 2 === 1;
  return quarterTurn ? { width: info.height, height: info.width } : { width: info.width, height: info.height };
}

export function reelLayout(videoWidth: number, videoHeight: number): ReelLayout {
  const fit = videoFit(videoWidth, videoHeight, REEL_WIDTH, REEL_HEIGHT);
  if (fit.fills) return { fills: true };
  // Whole video inside the frame, then zoomed like in the feed; what sticks out is cut off.
  const contain = Math.min(REEL_WIDTH / videoWidth, REEL_HEIGHT / videoHeight) * WIDE_ZOOM;
  const width = even(videoWidth * contain);
  const height = even(videoHeight * contain);
  return { fills: false, width, height, cropWidth: Math.min(width, REEL_WIDTH), cropHeight: Math.min(height, REEL_HEIGHT) };
}

/** Why a video cannot become a Reel, or null when it can. */
export function reelProblem(info: ReelSourceInfo): string | null {
  if (!(info.width > 0 && info.height > 0)) return 'Не удалось прочитать размер видео.';
  if (!(info.duration >= REEL_MIN_SECONDS)) return `Видео короче ${REEL_MIN_SECONDS} секунд: Instagram такие Reels не принимает.`;
  return null;
}

export function reelVideoFilter(layout: ReelLayout): string {
  const W = REEL_WIDTH;
  const H = REEL_HEIGHT;
  if (layout.fills) {
    return `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},setsar=1,fps=30,format=yuv420p[v]`;
  }
  // The background is blurred at a tiny size: almost no work for the processor.
  return [
    '[0:v]split=2[bg][fg]',
    `[bg]scale=90:160:force_original_aspect_ratio=increase,crop=90:160,boxblur=8:2,eq=saturation=1.5:brightness=-0.06,scale=${W}:${H},setsar=1[b]`,
    `[fg]scale=${layout.width}:${layout.height},crop=${layout.cropWidth}:${layout.cropHeight},setsar=1[f]`,
    '[b][f]overlay=(W-w)/2:(H-h)/2,fps=30,format=yuv420p[v]',
  ].join(';');
}

/**
 * ffmpeg arguments for a Reel Instagram accepts: H.264 720x1280 30 fps, keyframe every 2 s,
 * AAC 48 kHz stereo, index at the start of the file. Videos without sound get a silent track.
 */
export function reelFfmpegArgs(input: string, output: string, info: ReelSourceInfo, maxSeconds = REEL_MAX_SECONDS): string[] {
  const { width, height } = uprightSize(info);
  const seconds = Math.min(maxSeconds, info.duration);
  const args = ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-i', input];
  if (!info.hasAudio) args.push('-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000');
  args.push(
    '-filter_complex', reelVideoFilter(reelLayout(width, height)),
    '-map', '[v]', '-map', info.hasAudio ? '0:a:0' : '1:a:0',
    '-t', seconds.toFixed(2),
    '-c:v', 'libx264', '-preset', 'veryfast', '-profile:v', 'high', '-crf', '23', '-maxrate', '3500k', '-bufsize', '7000k',
    '-g', '60', '-keyint_min', '60', '-sc_threshold', '0',
    '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-ac', '2',
    '-threads', '1', '-movflags', '+faststart',
  );
  if (!info.hasAudio) args.push('-shortest');
  args.push(output);
  return args;
}

/** Reads ffprobe JSON (-show_streams -show_format) into the facts the Reel needs. */
export function parseReelProbe(probe: any): ReelSourceInfo {
  const streams: any[] = Array.isArray(probe?.streams) ? probe.streams : [];
  const video = streams.find((stream) => stream?.codec_type === 'video') || {};
  const sideRotation = Array.isArray(video.side_data_list)
    ? video.side_data_list.find((item: any) => item && item.rotation !== undefined)?.rotation
    : undefined;
  const rotation = Number(sideRotation ?? video.tags?.rotate ?? 0) || 0;
  return {
    width: Number(video.width) || 0,
    height: Number(video.height) || 0,
    rotation,
    duration: Number(probe?.format?.duration) || Number(video.duration) || 0,
    hasAudio: streams.some((stream) => stream?.codec_type === 'audio'),
  };
}
