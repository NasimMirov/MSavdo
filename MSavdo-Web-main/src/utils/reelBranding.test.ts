import test from 'node:test';
import assert from 'node:assert/strict';
import { reelFfmpegArgs } from './instagramReel.ts';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findReelBrandAssets, reelBrandFilter, renderBrandedOrPlain, withReelBranding } from './reelBranding.ts';

const assets = { promoVideo: '/app/server-assets/reel-promo.webm' };
const vertical = { width: 1080, height: 1920, duration: 20, hasAudio: true };

test('the promo becomes input #1, read with the libvpx decoder, and the clip filter feeds the overlay', () => {
  const plain = reelFfmpegArgs('in.mp4', 'out.mp4', vertical);
  const args = withReelBranding(plain, assets);
  assert.deepEqual(args.slice(args.indexOf('-i'), args.indexOf('-i') + 6), ['-i', 'in.mp4', '-c:v', 'libvpx-vp9', '-i', assets.promoVideo]);
  const filter = args[args.indexOf('-filter_complex') + 1];
  assert.ok(filter.endsWith(`[base];${reelBrandFilter()}`));
  assert.equal(filter.match(/\[v\]/g)?.length, 1);
  assert.deepEqual(args.slice(args.indexOf('-map'), args.indexOf('-map') + 4), ['-map', '[v]', '-map', '0:a:0']);
  // Encoding settings are untouched; the only -c:v before the output is still libx264.
  assert.deepEqual(args.slice(args.indexOf('-t')), plain.slice(plain.indexOf('-t')));
});

test('the badge from the last promo frame stays, and the clip length still wins', () => {
  const filter = reelBrandFilter();
  assert.match(filter, /^\[1:v\]scale=604:-2:flags=lanczos\[promo\];\[base\]\[promo\]overlay=58:21:/);
  assert.match(filter, /eof_action=repeat/);
  assert.doesNotMatch(filter, /shortest/);
  assert.ok(filter.endsWith('format=yuv420p[v]'));
});

test('a silent video keeps its added silent track, now as input #2', () => {
  const args = withReelBranding(reelFfmpegArgs('in.mp4', 'out.mp4', { ...vertical, hasAudio: false }), assets);
  const inputs = args.flatMap((arg, index) => (arg === '-i' ? [args[index + 1]] : []));
  assert.deepEqual(inputs, ['in.mp4', assets.promoVideo, 'anullsrc=channel_layout=stereo:sample_rate=48000']);
  assert.ok(args.includes('2:a:0'));
  assert.ok(!args.includes('1:a:0'));
  assert.ok(args.includes('-shortest'));
});

test('unexpected ffmpeg arguments are refused instead of guessed', () => {
  assert.throws(() => withReelBranding(['-i', 'in.mp4', 'out.mp4'], assets));
});

test('the promo file must exist and not be empty', async () => {
  const dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'reel-promo-'));
  try {
    const file = path.join(dir, 'promo.webm');
    await assert.rejects(findReelBrandAssets(file), /Нет файла анимации/);
    await fs.promises.writeFile(file, '');
    await assert.rejects(findReelBrandAssets(file), /Нет файла анимации/);
    await fs.promises.writeFile(file, 'webm');
    assert.deepEqual(await findReelBrandAssets(file), { promoVideo: file });
  } finally {
    await fs.promises.rm(dir, { recursive: true, force: true });
  }
});

test('the promo shipped with the server is in place', async () => {
  const file = path.join(import.meta.dirname, '..', '..', 'server-assets', 'reel-promo.webm');
  const { promoVideo } = await findReelBrandAssets(file);
  assert.ok((await fs.promises.stat(promoVideo)).size < 3 * 1024 * 1024, 'keep the asset small');
});

test('when ffmpeg fails with the overlay the plain clip is rendered and the reason is logged', async () => {
  const runs: string[][] = [];
  const warnings: string[] = [];
  let cleaned = 0;
  const result = await renderBrandedOrPlain({
    plainArgs: ['plain'],
    brandedArgs: async () => ['branded'],
    run: async (args) => {
      runs.push(args);
      if (args[0] === 'branded') throw new Error('ffmpeg exit 1: No such filter');
    },
    cleanup: async () => { cleaned += 1; },
    warn: (message) => warnings.push(message),
  });
  assert.deepEqual(result, { branded: false });
  assert.deepEqual(runs, [['branded'], ['plain']]);
  assert.equal(cleaned, 1);
  assert.match(warnings[0], /No such filter/);
});

test('missing overlay assets fall back to the plain clip; branding off renders plain silently', async () => {
  const warnings: string[] = [];
  const runs: string[][] = [];
  const base = { plainArgs: ['plain'], run: async (args: string[]) => { runs.push(args); }, cleanup: async () => {}, warn: (m: string) => warnings.push(m) };
  assert.deepEqual(await renderBrandedOrPlain({ ...base, brandedArgs: async () => { throw new Error('Нет файла анимации'); } }), { branded: false });
  assert.match(warnings[0], /Нет файла анимации/);
  assert.deepEqual(await renderBrandedOrPlain({ ...base, brandedArgs: async () => null }), { branded: false });
  assert.equal(warnings.length, 1);
  assert.deepEqual(await renderBrandedOrPlain({ ...base, brandedArgs: async () => ['branded'] }), { branded: true });
  assert.deepEqual(runs, [['plain'], ['plain'], ['branded']]);
});

test('a missing ffmpeg is reported, not retried', async () => {
  const runs: string[][] = [];
  const missing = Object.assign(new Error('spawn ffmpeg ENOENT'), { code: 'ENOENT' });
  await assert.rejects(renderBrandedOrPlain({
    plainArgs: ['plain'],
    brandedArgs: async () => ['branded'],
    run: async (args) => { runs.push(args); throw missing; },
    cleanup: async () => {},
    warn: () => {},
  }), /ENOENT/);
  assert.deepEqual(runs, [['branded']]);
});
