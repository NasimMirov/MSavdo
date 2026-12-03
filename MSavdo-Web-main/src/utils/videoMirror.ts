// Copies of product videos in Cloudflare R2: playback from a nearby CDN node
// instead of the Chinese source. Nothing is stored on the API server.
import crypto from 'node:crypto';

const MIRRORABLE_VIDEO_HOSTS = ['taobao.com', 'alicdn.com', 'tbcdn.cn', '1688.com', 'tmall.com', 'alibaba.com', 'aliyuncs.com'];

/** Only videos from the Chinese marketplaces are copied; YouTube and own links are played as they are. */
export function isMirrorableVideoUrl(src: string): boolean {
  try {
    const url = new URL(src);
    return (url.protocol === 'https:' || url.protocol === 'http:')
      && MIRRORABLE_VIDEO_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

/** Stable object name: the same source link always maps to the same file. */
export function videoMirrorKey(src: string): string {
  return `v/${crypto.createHash('sha256').update(src).digest('hex').slice(0, 32)}.mp4`;
}

export function videoMirrorPublicUrl(baseUrl: string, key: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/${key}`;
}

/** Retry failed copies with growing pauses: 10 min, 20 min, 40 min … up to once a day. */
export function nextVideoMirrorAttemptAt(attempts: number, now = Date.now()): number {
  const delay = Math.min(24 * 60 * 60 * 1000, 10 * 60 * 1000 * 2 ** Math.max(0, attempts - 1));
  return now + delay;
}

/**
 * Light copies for phones on slow mobile internet. Bump the version when the
 * encoding changes: the server then remakes every copy under a new name, so
 * no browser or CDN keeps playing the old file.
 *   1 — 480p, about 0.6 Mbit/s ("-lite.mp4")
 *   2 — 360p, about 0.35 Mbit/s ("-360.mp4")
 */
export const LITE_VIDEO_VERSION = 2;

export function videoLiteKey(key: string, version = LITE_VIDEO_VERSION): string {
  return key.replace(/\.mp4$/, version <= 1 ? '-lite.mp4' : '-360.mp4');
}

/** A light copy is only worth making when the original is heavy for a slow line. */
export function needsLiteVideo(info: { bitRate: number; width: number; height: number }): boolean {
  const shortSide = Math.min(info.width || 0, info.height || 0);
  if (!info.bitRate) return shortSide > 400;
  return info.bitRate > 450_000 || shortSide > 400;
}

/** ffmpeg arguments: 360p on the short side, about 0.35 Mbit/s, at most 30 fps, keyframe every 2 s, playable while loading. */
export function liteVideoFfmpegArgs(input: string, output: string): string[] {
  return [
    '-hide_banner', '-loglevel', 'error', '-nostdin', '-y',
    '-i', input,
    '-map', '0:v:0', '-map', '0:a:0?',
    '-vf', "scale=w='if(gte(iw,ih),-2,min(360,iw))':h='if(gte(iw,ih),min(360,ih),-2)'",
    '-fpsmax', '30',
    '-c:v', 'libx264', '-preset', 'veryfast', '-profile:v', 'main', '-pix_fmt', 'yuv420p',
    '-crf', '30', '-maxrate', '380k', '-bufsize', '760k', '-g', '48', '-keyint_min', '24',
    '-c:a', 'aac', '-b:a', '48k', '-ac', '1',
    '-threads', '1', '-movflags', '+faststart',
    output,
  ];
}
