import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveManufacturer } from './manufacturer.ts';

test('source value wins, then specifications, then description, then brand', () => {
  const specs = [{ name: 'Производитель', value: 'Xiaomi Technology' }, { name: 'Бренд', value: 'Redmi' }];
  assert.equal(resolveManufacturer({ manufacturer: 'Huawei', specifications: specs }), 'Huawei');
  assert.equal(resolveManufacturer({ specifications: specs, brand: 'Mi' }), 'Xiaomi Technology');
  assert.equal(resolveManufacturer({ description: 'Описание товара:\nТекст.\n\nХарактеристики:\n• Изготовитель: Baseus\n• Цвет: чёрный', brand: 'Mi' }), 'Baseus');
  assert.equal(resolveManufacturer({ brand: 'Anker' }), 'Anker');
  assert.equal(resolveManufacturer({ specifications: [{ name: 'Brand', value: 'UGREEN' }] }), 'UGREEN');
});

test('countries, placeholders and Chinese-only names are not a manufacturer', () => {
  assert.equal(resolveManufacturer({ manufacturer: 'Китай', specifications: [{ name: 'Производитель', value: 'OEM' }] }), '');
  assert.equal(resolveManufacturer({ specifications: [{ name: '厂家', value: '深圳市某某公司' }], brand: 'без бренда' }), '');
  assert.equal(resolveManufacturer({ manufacturer: 'China', brand: 'Joyroom' }), 'Joyroom');
});

test('glued 1688 rows and "own brand" translations are cleaned', () => {
  assert.equal(resolveManufacturer({ specifications: [{ name: 'бренд', value: 'Технология Бавей / Выходной ток / 20' }] }), 'Технология Бавей');
  assert.equal(resolveManufacturer({ specifications: [{ name: 'бренд', value: 'Автономия / Категория товара / Лоферы' }] }), '');
});
