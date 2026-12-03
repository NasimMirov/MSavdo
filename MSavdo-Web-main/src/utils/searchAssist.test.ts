import test from 'node:test';
import assert from 'node:assert/strict';
import type { Category } from '../types';
import {
  categoryLabel,
  highlightParts,
  matchCategories,
  normalizeSearchText,
  searchAlternatives,
  stemRussianWord,
  switchKeyboardLayout,
  transliterateToCyrillic,
} from './searchAssist';

test('switchKeyboardLayout fixes text typed in the wrong layout', () => {
  assert.equal(switchKeyboardLayout('ntktajy'), 'телефон');
  assert.equal(switchKeyboardLayout('сфыу'), 'case');
  assert.equal(switchKeyboardLayout('iphone чехол'), 'iphone чехол');
});

test('transliterateToCyrillic reads Latin phonetically', () => {
  assert.equal(transliterateToCyrillic('noutbuk'), 'ноутбук');
  assert.equal(transliterateToCyrillic('chehol'), 'чехол');
  assert.equal(transliterateToCyrillic('кроссовки'), 'кроссовки');
});

test('stemRussianWord drops common endings but keeps short words', () => {
  assert.equal(stemRussianWord('наушников'), 'наушник');
  assert.equal(stemRussianWord('сумка'), 'сумк');
  assert.equal(stemRussianWord('чай'), 'чай');
});

test('normalizeSearchText folds case, ё and Tajik letters', () => {
  assert.equal(normalizeSearchText('Ёлка, ҳуқуқ!'), 'елка хукук');
});

test('searchAlternatives returns unique fallbacks without the original query', () => {
  const alternatives = searchAlternatives('ntktajy');
  assert.equal(alternatives[0], 'телефон');
  assert.ok(!alternatives.includes('ntktajy'));
  assert.equal(new Set(alternatives).size, alternatives.length);
  assert.ok(searchAlternatives('чехол для iphone').includes('чехол iphone'));
  assert.deepEqual(searchAlternatives('   '), []);
});

test('categoryLabel shows only the last part of the path', () => {
  assert.equal(categoryLabel({ name: 'Компьютеры и оргтехника / Ноутбуки' }), 'Ноутбуки');
  assert.equal(categoryLabel({ name: 'A / B', label: 'Короткое' }), 'Короткое');
  assert.equal(categoryLabel({ name: 'Одежда' }), 'Одежда');
});

test('highlightParts marks matched pieces', () => {
  assert.deepEqual(highlightParts('Чехол для iPhone', 'iphone'), [
    { text: 'Чехол для ', match: false },
    { text: 'iPhone', match: true },
  ]);
  assert.deepEqual(highlightParts('Ёлка', 'елка'), [{ text: 'Ёлка', match: true }]);
  assert.deepEqual(highlightParts('abc', 'a'), [{ text: 'abc', match: false }]);
});

test('matchCategories finds subcategories by short name, also in the wrong layout', () => {
  const tree = [
    {
      id: 1,
      name: 'Компьютеры и оргтехника',
      product_count: 10,
      subcategories: [
        { id: 2, name: 'Компьютеры и оргтехника / Ноутбуки', product_count: 4, subcategories: [] },
        { id: 3, name: 'Компьютеры и оргтехника / Принтеры', product_count: 0, subcategories: [] },
      ],
    },
  ] as unknown as Category[];
  const matches = matchCategories(tree, 'ноут');
  assert.equal(matches[0]?.label, 'Ноутбуки');
  assert.equal(matches[0]?.parentLabel, 'Компьютеры и оргтехника');
  assert.equal(matchCategories(tree, 'yjen')[0]?.label, 'Ноутбуки');
  assert.deepEqual(matchCategories(tree, 'x'), []);
});
