import test from 'node:test';
import assert from 'node:assert/strict';
import { acceptCorrection, proofreadDescriptionSegments, segmentDescription } from './descriptionProofread.ts';

const DESCRIPTION = [
  'Дар анбор мавҷуд нест. Мӯҳлати расонидан 15–35 рӯз аст.',
  'Тавсифи маҳсулот:\nайнаки ҳушманд с 8-мегапиксельной камерой, 16 ГБ. Мавод: Пластик',
  'Нет в наличии. Доставка занимает 15–35 дней.',
  'Описание товара:\nУмные очки с камерой 8 Мп, подходит для видео звонков.',
  'Категория: Очки и оптика',
  'Характеристики:\n• Камера: 8-мегапиксельная камера\n• БАРАН: 16Г\n• Функция связи: поддерживать',
  'Барои фармоиш додани ин ва дигар маҳсулоти гуногун ба M.Savdo муроҷиат кунед.',
  'Заказывайте этот и другие различные товары в M.Savdo — мы доставляем их до вашего дома.',
].join('\n\n');

test('segments rebuild the original text and skip templates', () => {
  const { parts, segments } = segmentDescription(DESCRIPTION);
  assert.equal(parts.join(''), DESCRIPTION);
  assert.deepEqual(segments.map((segment) => [segment.language, segment.kind, segment.text]), [
    ['tg', 'text', 'айнаки ҳушманд с 8-мегапиксельной камерой, 16 ГБ. Мавод: Пластик'],
    ['ru', 'text', 'Умные очки с камерой 8 Мп, подходит для видео звонков.'],
    ['ru', 'spec', 'Камера: 8-мегапиксельная камера'],
    ['ru', 'spec', 'БАРАН: 16Г'],
    ['ru', 'spec', 'Функция связи: поддерживать'],
  ]);
});

test('each language is corrected separately and the structure is kept', async () => {
  const prompts: string[] = [];
  const result = await proofreadDescriptionSegments(DESCRIPTION, async ({ language, user }) => {
    prompts.push(user);
    return language === 'ru'
      ? '[[1]]\nУмные очки с камерой 8 Мп, подходят для видеозвонков.\n[[2]]\nКамера: 8 Мп\n[[3]]\n• Оперативная память: 16 ГБ\n[[4]]\nФункция связи: есть'
      : '[[1]]\nайнаки ҳушманд бо камераи 8-мегапикселӣ, 16 ГБ. Мавод: Пластик';
  });
  assert.equal(prompts.length, 2);
  assert.doesNotMatch(prompts[0], /айнаки/);
  assert.equal(result.changed, 5);
  assert.equal(result.description, DESCRIPTION
    .replace('айнаки ҳушманд с 8-мегапиксельной камерой', 'айнаки ҳушманд бо камераи 8-мегапикселӣ')
    .replace('подходит для видео звонков', 'подходят для видеозвонков')
    .replace('• Камера: 8-мегапиксельная камера', '• Камера: 8 Мп')
    .replace('• БАРАН: 16Г', '• Оперативная память: 16 ГБ')
    .replace('• Функция связи: поддерживать', '• Функция связи: есть'));
});

test('a broken correction keeps that block and does not fail the rest', async () => {
  const result = await proofreadDescriptionSegments(DESCRIPTION, async () => (
    '[[1]]\nУмные очки ҳушманд.\n[[2]]\nКамера без числа\n[[3]]\nОперативная память: 16 ГБ\n[[4]]\nФункция связи: есть'
  ), ['ru']);
  assert.equal(result.changed, 2);
  assert.equal(result.rejected, 2);
  assert.match(result.description, /Умные очки с камерой 8 Мп, подходит для видео звонков\./);
  assert.match(result.description, /• Камера: 8-мегапиксельная камера/);
  assert.match(result.description, /• Оперативная память: 16 ГБ/);
});

test('corrections that lose numbers, add Arabic script or drop Tajik letters are rejected', () => {
  const ru = { part: 0, prefix: '', text: 'Ёмкость аккумулятора 320, вес 50 г', kind: 'text' as const, language: 'ru' as const };
  assert.equal(acceptCorrection(ru, 'Ёмкость аккумулятора большая, вес 50 г'), null);
  const tg = { part: 0, prefix: '', text: 'пуркунандаи тези барқ PD, 200 Вт', kind: 'text' as const, language: 'tg' as const };
  assert.equal(acceptCorrection(tg, 'пуркунандаи теزهи барқ PD, 200 Вт'), null);
  assert.equal(acceptCorrection(tg, 'быстрая зарядка PD, 200 Вт'), null);
  assert.equal(acceptCorrection(tg, 'пуркунандаи зуди барқ PD, 200 Вт'), 'пуркунандаи зуди барқ PD, 200 Вт');
});

test('when every model call fails the error is reported', async () => {
  await assert.rejects(proofreadDescriptionSegments(DESCRIPTION, async () => { throw new Error('нет связи'); }), /нет связи/);
});
