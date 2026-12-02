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
