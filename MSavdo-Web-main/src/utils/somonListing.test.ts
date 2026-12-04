import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildSomonDescription, isSomonAirEligible, SOMON_AIR_LINE, SOMON_DESCRIPTION_MAX, SOMON_ORDER_FOOTER, SOMON_ORDER_HEADER,
  somonVideoTag, somonYoutubeWatchUrl,
} from './somonListing';

test('to-order light goods start with delivery header and air line', () => {
  const text = buildSomonDescription({ body: 'Кроссовки кожаные.', title: 'Кроссовки', deliveryType: 'order', maxWeightKg: 0.8 });
  assert.equal(text, `${SOMON_ORDER_HEADER}\n${SOMON_AIR_LINE}\n\nКроссовки кожаные.\n\n${SOMON_ORDER_FOOTER}`);
});

test('to-order heavy goods have no air line', () => {
  const text = buildSomonDescription({ body: 'Диван.', title: 'Диван', deliveryType: null, maxWeightKg: 40 });
  assert.ok(text.startsWith(`${SOMON_ORDER_HEADER}\n\nДиван.`));
  assert.ok(!text.includes(SOMON_AIR_LINE));
});

test('in-stock goods keep only the description', () => {
  assert.equal(buildSomonDescription({ body: 'Телефон.', title: 'Телефон', deliveryType: 'stock', maxWeightKg: 0.3 }), 'Телефон.');
});

test('empty body falls back to title and long body is cut to the limit', () => {
  assert.ok(buildSomonDescription({ body: '', title: 'Сумка', deliveryType: 'order', maxWeightKg: 1 }).includes('\n\nСумка\n\n'));
  const long = buildSomonDescription({ body: 'а'.repeat(20000), title: 'x', deliveryType: 'order', maxWeightKg: 1 });
  assert.ok(long.length <= SOMON_DESCRIPTION_MAX);
  assert.ok(long.endsWith(SOMON_ORDER_FOOTER));
});

test('air eligibility needs a known weight under 5 kg', () => {
  assert.equal(isSomonAirEligible(4.9), true);
  assert.equal(isSomonAirEligible(5), false);
  assert.equal(isSomonAirEligible(0), false);
  assert.equal(isSomonAirEligible(undefined), false);
});

test('video tags follow the Somon guide', () => {
  assert.equal(somonVideoTag('https://cdn.example.com/v/a.mp4'), 'video_upload_by_URL');
  assert.equal(somonVideoTag('https://youtu.be/dQw4w9WgXcQ'), 'video_link');
  assert.equal(somonVideoTag('https://cdn.example.com/v/a.mp4', 'video'), 'video');
  assert.equal(somonVideoTag('https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'video'), 'video_link');
  assert.equal(somonYoutubeWatchUrl('https://youtube.com/shorts/dQw4w9WgXcQ?si=1'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(somonYoutubeWatchUrl('https://cdn.example.com/a.mp4'), '');
});
