// Video feed playback order, Reels-style: the direct CDN link first (fast start),
// then the original link, and the server proxy only as a last resort.

const REMOTE_VIDEO_HOST_RE = /^https:\/\/[^/]*(taobao|alicdn|tbcdn|1688|tmall|alibaba|aliyuncs)\./i;

export const isRemoteVideoSource = (src: string) => REMOTE_VIDEO_HOST_RE.test(src);

export function videoSourceCandidates(item: { src: string; source?: string }, proxyUrl: (src: string) => string): string[] {
  const original = item.source || item.src;
  const candidates = [item.src, original];
  if (isRemoteVideoSource(original)) candidates.push(proxyUrl(original));
  return [...new Set(candidates.filter(Boolean))];
}

/** The active and the next two videos buffer fully (360p copies are small); the ones around only load their header. */
export function videoPreload(index: number, activeIndex: number): 'auto' | 'metadata' | 'none' {
  if (index >= activeIndex && index <= activeIndex + 2) return 'auto';
  if (index === activeIndex + 3 || index === activeIndex - 1) return 'metadata';
  return 'none';
}

/** CDN origins worth opening a connection to before the video element asks for them. */
export function videoOrigins(sources: string[], limit = 4): string[] {
  const origins = new Set<string>();
  for (const src of sources) {
    try {
      const url = new URL(src);
      if (url.protocol === 'https:') origins.add(url.origin);
    } catch {
      // not a URL (e.g. relative) — nothing to preconnect
    }
    if (origins.size >= limit) break;
  }
  return [...origins];
}
