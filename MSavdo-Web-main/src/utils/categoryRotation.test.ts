import test from 'node:test';
import assert from 'node:assert/strict';
import { categoryRotationKey, mergeCategoryOptions, nextCategoryOption, similarCategoryOptions, toCategoryOption } from './categoryRotation.ts';

const categories = [
  { id: 1, name: 'Наушники', path: 'Электроника / Аудиотехника / Наушники' },
  { id: 2, name: 'Колонки', path: 'Электроника / Аудиотехника / Колонки' },
  { id: 3, name: 'Микрофоны', path: 'Электроника / Аудиотехника / Микрофоны' },
  { id: 4, name: 'Смартфоны', path: 'Электроника / Телефоны / Смартфоны' },
  { id: 5, name: 'Столы', path: 'Дом и сад / Мебель / Столы' },
];

test('options keep priority order without duplicates', () => {
  const ai = [toCategoryOption(categories[0], 'ИИ'), toCategoryOption(categories[2], 'ИИ')];
  const rules = [toCategoryOption(categories[2], 'правила'), toCategoryOption(categories[1], 'правила')];
  assert.deepEqual(mergeCategoryOptions([ai, rules]).map((option) => option.id), [1, 3, 2]);
});

test('similar options come from the same group, closest to the product text first', () => {
  const similar = similarCategoryOptions(toCategoryOption(categories[0], 'ИИ'), categories, 4, 'Петличный микрофон для телефона');
  assert.deepEqual(similar.map((option) => option.id), [3], 'speakers share no words with a microphone');
});

test('unrelated neighbours are not offered, a catch-all sibling is', () => {
  const brands = Array.from({ length: 20 }, (_, index) => ({ id: 100 + index, name: `Brand${index}`, path: `Телефоны / Мобильные телефоны / Brand${index}` }));
  brands.push({ id: 200, name: 'Другая марка', path: 'Телефоны / Мобильные телефоны / Другая марка' });
  const similar = similarCategoryOptions(toCategoryOption(brands[0], 'ИИ'), brands, 4, 'Смартфон Ouki WP62');
  assert.deepEqual(similar.map((option) => option.id), [200]);
});

test('each repeat click gives the next option and skips the current category', () => {
  const options = [1, 2, 3].map((id) => toCategoryOption(categories[id - 1], 'ИИ'));
  const rotation = { key: 'k', options, position: 0 };
  assert.deepEqual(nextCategoryOption(rotation, 1), { option: options[1], position: 1 });
  assert.equal(nextCategoryOption({ ...rotation, position: 2 }, 1)?.option.id, 2, 'wraps around past the current category');
});

test('rotation key ignores the selected category but not product data', () => {
  const base = { id: 7, title: 'Наушники', description: 'TWS', specifications: [] };
  assert.equal(categoryRotationKey(base), categoryRotationKey({ ...base, category_id: 3 } as typeof base));
  assert.notEqual(categoryRotationKey(base), categoryRotationKey({ ...base, title: 'Колонка' }));
});

test('loose mode offers neighbours of a small specific group', () => {
  const shoes = ['Мужская обувь', 'Женская обувь', 'Детская обувь'].map((name, index) => ({ id: 300 + index, name, path: `Одежда / Обувь / ${name}` }));
  const best = toCategoryOption(shoes[0], 'ИИ');
  assert.deepEqual(similarCategoryOptions(best, shoes, 4, 'Мужские туфли'), []);
  assert.deepEqual(similarCategoryOptions(best, shoes, 4, 'Мужские туфли', true).map((option) => option.id), [301, 302]);
});
