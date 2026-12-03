import test from 'node:test';
import assert from 'node:assert/strict';
import { isMirrorableVideoUrl, nextVideoMirrorAttemptAt, videoMirrorKey, videoMirrorPublicUrl } from './videoMirror.ts';

test('only marketplace videos are copied', () => {
  assert.equal(isMirrorableVideoUrl('https://cloud.video.taobao.com/play/u/1/p/2/e/6/t/1/2.mp4'), true);
  assert.equal(isMirrorableVideoUrl('http://caiyuanbao.alicdn.com/a.mp4'), true);
  assert.equal(isMirrorableVideoUrl('https://www.youtube.com/watch?v=abc'), false);
  assert.equal(isMirrorableVideoUrl('https://evil-alicdn.com/a.mp4'), false);
  assert.equal(isMirrorableVideoUrl('not a url'), false);
});

test('the same source always gets the same object name', () => {
  const key = videoMirrorKey('https://cloud.video.taobao.com/play/u/1/2.mp4');
  assert.match(key, /^v\/[a-f0-9]{32}\.mp4$/);
  assert.equal(key, videoMirrorKey('https://cloud.video.taobao.com/play/u/1/2.mp4'));
  assert.notEqual(key, videoMirrorKey('https://cloud.video.taobao.com/play/u/1/3.mp4'));
  assert.equal(videoMirrorPublicUrl('https://v.example.com/', key), `https://v.example.com/${key}`);
});

test('retries back off up to once a day', () => {
  const minute = 60 * 1000;
  assert.equal(nextVideoMirrorAttemptAt(1, 0), 10 * minute);
  assert.equal(nextVideoMirrorAttemptAt(2, 0), 20 * minute);
  assert.equal(nextVideoMirrorAttemptAt(30, 0), 24 * 60 * minute);
});

test('light copies are made only for heavy videos', async () => {
  const { needsLiteVideo, videoLiteKey, liteVideoFfmpegArgs } = await import('./videoMirror.ts');
  assert.equal(videoLiteKey('v/0123456789abcdef0123456789abcdef.mp4', 1), 'v/0123456789abcdef0123456789abcdef-lite.mp4');
  assert.equal(videoLiteKey('v/0123456789abcdef0123456789abcdef.mp4'), 'v/0123456789abcdef0123456789abcdef-360.mp4');
  assert.equal(needsLiteVideo({ bitRate: 2_000_000, width: 720, height: 1280 }), true);
  assert.equal(needsLiteVideo({ bitRate: 600_000, width: 480, height: 854 }), true);
  assert.equal(needsLiteVideo({ bitRate: 384_000, width: 720, height: 720 }), true);
  assert.equal(needsLiteVideo({ bitRate: 300_000, width: 360, height: 640 }), false);
  assert.equal(needsLiteVideo({ bitRate: 0, width: 360, height: 640 }), false);
  const args = liteVideoFfmpegArgs('in.mp4', 'out.mp4');
  assert.equal(args.at(-1), 'out.mp4');
  assert.ok(args.includes('+faststart'));
  assert.ok(args.some((arg) => arg.includes('min(360')));
});
