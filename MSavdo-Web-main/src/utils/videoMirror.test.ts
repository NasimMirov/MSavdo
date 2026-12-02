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
