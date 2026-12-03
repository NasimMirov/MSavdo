import test from 'node:test';
import assert from 'node:assert/strict';
import { parseReelProbe, reelFfmpegArgs, reelLayout, reelProblem, reelVideoFilter, uprightSize } from './instagramReel.ts';

test('a vertical video fills the Reel frame', () => {
  assert.deepEqual(reelLayout(720, 1280), { fills: true });
  assert.deepEqual(reelLayout(540, 1080), { fills: true });
  assert.match(reelVideoFilter({ fills: true }), /force_original_aspect_ratio=increase,crop=720:1280/);
});

test('a wide video is zoomed like in the feed and cut to the frame width', () => {
  // 16:9 inside 720x1280 is 720x405, zoomed 1.5x it is 1080x608, cut to 720 wide.
  assert.deepEqual(reelLayout(1280, 720), { fills: false, width: 1080, height: 608, cropWidth: 720, cropHeight: 608 });
  const filter = reelVideoFilter(reelLayout(1280, 720));
  assert.match(filter, /boxblur/);
  assert.match(filter, /scale=1080:608,crop=720:608/);
  assert.match(filter, /overlay=\(W-w\)\/2:\(H-h\)\/2/);
});

test('a square video keeps even sizes', () => {
  const layout = reelLayout(800, 800);
  assert.equal(layout.fills, false);
  if (!layout.fills) {
    assert.equal(layout.width % 2, 0);
    assert.equal(layout.height % 2, 0);
    assert.equal(layout.cropWidth, 720);
  }
});

test('phone videos with rotation metadata are measured upright', () => {
  assert.deepEqual(uprightSize({ width: 1920, height: 1080, rotation: -90 }), { width: 1080, height: 1920 });
  assert.deepEqual(uprightSize({ width: 1920, height: 1080, rotation: 180 }), { width: 1920, height: 1080 });
});

test('too short or unreadable videos are refused with a reason', () => {
  assert.match(String(reelProblem({ width: 720, height: 1280, duration: 2, hasAudio: true })), /короче/);
  assert.match(String(reelProblem({ width: 0, height: 0, duration: 20, hasAudio: true })), /размер/);
  assert.equal(reelProblem({ width: 720, height: 1280, duration: 20, hasAudio: true }), null);
});

test('ffmpeg arguments: length cap, faststart and a silent track for mute videos', () => {
  const mute = reelFfmpegArgs('in.mp4', 'out.mp4', { width: 720, height: 1280, duration: 200, hasAudio: false });
  assert.equal(mute[mute.indexOf('-t') + 1], '90.00');
  assert.ok(mute.includes('anullsrc=channel_layout=stereo:sample_rate=48000'));
  assert.ok(mute.includes('-shortest'));
  assert.equal(mute[mute.indexOf('-movflags') + 1], '+faststart');
  assert.equal(mute.at(-1), 'out.mp4');

  const withSound = reelFfmpegArgs('in.mp4', 'out.mp4', { width: 1280, height: 720, duration: 15.5, hasAudio: true });
  assert.equal(withSound[withSound.indexOf('-t') + 1], '15.50');
  assert.ok(!withSound.includes('-shortest'));
  assert.ok(withSound.includes('0:a:0'));
});

test('ffprobe output is read into width, height, rotation, length and sound', () => {
  const info = parseReelProbe({
    streams: [
      { codec_type: 'video', width: 1920, height: 1080, side_data_list: [{ rotation: -90 }] },
      { codec_type: 'audio' },
    ],
    format: { duration: '12.48' },
  });
  assert.deepEqual(info, { width: 1920, height: 1080, rotation: -90, duration: 12.48, hasAudio: true });
  assert.equal(parseReelProbe({ streams: [{ codec_type: 'video', width: 720, height: 1280 }], format: {} }).hasAudio, false);
});
