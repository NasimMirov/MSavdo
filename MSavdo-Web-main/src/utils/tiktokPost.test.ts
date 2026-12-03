import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TIKTOK_SCHEDULE,
  defaultTiktokCaption,
  isTiktokPrivacyLevel,
  nextTiktokSlot,
  normalizeTiktokSchedule,
  planTiktokQueue,
  tiktokChunkPlan,
  trimTiktokCaption,
} from './tiktokPost.ts';

const MB = 1024 * 1024;
const HOUR = 60 * 60 * 1000;
// 2026-12-03 12:00 in Dushanbe (UTC+5) = 07:00 UTC.
const noonDushanbe = Date.UTC(2026, 11, 3, 7, 0, 0);

test('small video is uploaded in one piece', () => {
  const plan = tiktokChunkPlan(12 * MB);
  assert.equal(plan.totalChunks, 1);
  assert.equal(plan.chunkSize, 12 * MB);
  assert.deepEqual(plan.chunks, [{ start: 0, end: 12 * MB - 1 }]);
});

test('large video: equal chunks, the last one carries the remainder', () => {
  const size = 47 * MB + 123;
  const plan = tiktokChunkPlan(size);
  assert.equal(plan.chunkSize, 10 * MB);
  assert.equal(plan.totalChunks, 4);
  assert.equal(plan.chunks[3].start, 30 * MB);
  assert.equal(plan.chunks[3].end, size - 1);
  // Chunks follow each other without gaps.
  plan.chunks.slice(1).forEach((chunk, index) => assert.equal(chunk.start, plan.chunks[index].end + 1));
});

test('empty file is refused', () => {
  assert.throws(() => tiktokChunkPlan(0));
});

test('schedule settings are kept within TikTok limits', () => {
  const schedule = normalizeTiktokSchedule({ intervalMinutes: 1, dailyCap: 50, startHour: 20, endHour: 8 });
  assert.equal(schedule.intervalMinutes, 20);
  assert.equal(schedule.dailyCap, 15);
  assert.equal(schedule.startHour, 20);
  assert.equal(schedule.endHour, 21);
  assert.deepEqual(normalizeTiktokSchedule({}), DEFAULT_TIKTOK_SCHEDULE);
});

test('first post goes right away inside posting hours', () => {
  assert.equal(nextTiktokSlot(noonDushanbe, [], DEFAULT_TIKTOK_SCHEDULE), noonDushanbe);
});

test('next post waits for the interval', () => {
  const slot = nextTiktokSlot(noonDushanbe, [noonDushanbe - 30 * 60_000], DEFAULT_TIKTOK_SCHEDULE);
  assert.equal(slot, noonDushanbe + 60 * 60_000);
});

test('at night the post waits for the morning', () => {
  const lateEvening = noonDushanbe + 11 * HOUR; // 23:00 Dushanbe
  const slot = nextTiktokSlot(lateEvening, [], DEFAULT_TIKTOK_SCHEDULE);
  assert.equal(slot, Date.UTC(2026, 11, 4, 4, 0, 0)); // 09:00 next day in Dushanbe
});

test('daily cap is never exceeded in any 24 hours', () => {
  const schedule = { ...DEFAULT_TIKTOK_SCHEDULE, intervalMinutes: 20, dailyCap: 3, startHour: 0, endHour: 24 };
  const posted = [noonDushanbe - 3 * HOUR, noonDushanbe - 2 * HOUR, noonDushanbe - HOUR];
  const slot = nextTiktokSlot(noonDushanbe, posted, schedule);
  assert.ok(slot > posted[0] + 24 * HOUR - 1);
  assert.ok(slot <= posted[0] + 24 * HOUR + 1000);
});

test('queue plan spreads videos over the day and respects the cap', () => {
  const plan = planTiktokQueue(noonDushanbe, [], 25, DEFAULT_TIKTOK_SCHEDULE);
  assert.equal(plan.length, 25);
  for (let index = 1; index < plan.length; index += 1) assert.ok(plan[index] - plan[index - 1] >= 90 * 60_000);
  for (const slot of plan) {
    const inLastDay = plan.filter((time) => time > slot - 24 * HOUR && time <= slot).length;
    assert.ok(inLastDay <= DEFAULT_TIKTOK_SCHEDULE.dailyCap);
    const localHour = new Date(slot + 5 * HOUR).getUTCHours();
    assert.ok(localHour >= 9 && localHour < 22, `hour ${localHour}`);
  }
});

test('caption is trimmed to 2200 characters without breaking an emoji', () => {
  const text = `${'а'.repeat(2199)}😀 хвост`;
  const trimmed = trimTiktokCaption(text);
  assert.ok(trimmed.length <= 2200);
  assert.ok(!/[\uD800-\uDBFF]$/.test(trimmed));
});

test('default caption has title, price, shop and tags', () => {
  const caption = defaultTiktokCaption({ id: 42, title: 'Лампа ночник', description: 'Тёплый свет. Ключевые слова для поиска: лампа', price_tjs: 549.6 });
  assert.match(caption, /^Лампа ночник/);
  assert.match(caption, /от 550 сомони/);
  assert.match(caption, /товар №42/);
  assert.doesNotMatch(caption, /Ключевые слова/);
  assert.match(caption, /#msavdo/);
});

test('privacy level check', () => {
  assert.equal(isTiktokPrivacyLevel('SELF_ONLY'), true);
  assert.equal(isTiktokPrivacyLevel('PUBLIC'), false);
});
