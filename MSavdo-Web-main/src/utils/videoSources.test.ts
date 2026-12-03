import test from 'node:test';
import assert from 'node:assert/strict';
import { videoOrigins, videoPreload, videoSourceCandidates } from './videoSources.ts';

const proxy = (src: string) => `/api/video-proxy?url=${encodeURIComponent(src)}`;

test('direct CDN link first, then the original link, then the proxy', () => {
  const original = 'https://cloud.video.taobao.com/play/u/1/p/2/e/6/t/1/2.mp4';
  const direct = 'https://caiyuanbao.alicdn.com/a/b.mp4?auth_key=1-0-0-x';
  assert.deepEqual(videoSourceCandidates({ src: direct, source: original }, proxy), [direct, original, proxy(original)]);
  assert.deepEqual(videoSourceCandidates({ src: original }, proxy), [original, proxy(original)]);
  assert.deepEqual(videoSourceCandidates({ src: 'https://cdn.example.com/v.mp4' }, proxy), ['https://cdn.example.com/v.mp4']);
});

test('the active and next video buffer, farther neighbours only load metadata', () => {
  assert.deepEqual([3, 4, 5, 6, 7, 8, 9].map((index) => videoPreload(index, 5)), ['none', 'metadata', 'auto', 'auto', 'auto', 'metadata', 'none']);
});

test('preconnect origins are unique', () => {
  assert.deepEqual(videoOrigins(['https://a.alicdn.com/1.mp4', 'https://a.alicdn.com/2.mp4', 'https://b.taobao.com/3.mp4', 'bad']), ['https://a.alicdn.com', 'https://b.taobao.com']);
});
