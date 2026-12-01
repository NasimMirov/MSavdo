import assert from 'node:assert/strict';
import test from 'node:test';
import { getSomonRequiredSlugs, resolveSomonAttributeValues } from './somonAttributes';

test('resolves men shoe size, type and condition', () => {
  const result = resolveSomonAttributeValues({
    rubricId: '2961',
    title: 'Мужские кроссовки для бега дышащие',
    variantSizes: ['39', '40', '41', '42', '43', '44'],
  });
  assert.deepEqual(result.missing, []);
  assert.equal(result.values.sostoyanie, '2');
  assert.equal(result.values.tip, '40');
  assert.equal(result.values['razmer-obuvi'], '10'); // 41, the middle of 39–44
});

test('maps women shoes with loafers to Туфли and parses size range from title', () => {
  const result = resolveSomonAttributeValues({
    rubricId: '2963',
    title: 'Женские лоферы из натуральной кожи 35-40',
  });
  assert.deepEqual(result.missing, []);
  assert.equal(result.values.tip, '100');
  assert.ok(result.values['razmer-obuvi']);
});

test('prefers sold variant sizes over the supplier size list and ignores delivery ranges', () => {
  const result = resolveSomonAttributeValues({
    rubricId: '2961',
    title: 'Зимние ботинки',
    description: 'Доставка занимает 15–35 дней.',
    specifications: { 'размер': '39,40,41,42,43,44 / Основные платформы' },
    variantSizes: ['41', '42', '43'],
  });
  assert.equal(result.values['razmer-obuvi'], '11'); // 42
  const noSize = resolveSomonAttributeValues({ rubricId: '2961', title: 'Кроссовки Max270', description: 'Доставка занимает 15–35 дней.', variantSizes: ['Стандарт'] });
  assert.deepEqual(noSize.missing, ['razmer-obuvi']);
});

test('falls back to Другое for shoe type when nothing matches', () => {
  const result = resolveSomonAttributeValues({ rubricId: '2961', title: 'Мужская обувь', variantSizes: ['42'] });
  assert.equal(result.values.tip, '110');
  assert.equal(result.sources.tip, 'fallback_other');
});

test('reports shoes without a size as unpublishable', () => {
  const result = resolveSomonAttributeValues({ rubricId: '2961', title: 'Мужские ботинки зимние' });
  assert.equal(result.values.tip, '20');
  assert.deepEqual(result.missing, ['razmer-obuvi']);
});

test('resolves car accessory type for diagnostic tools and chargers', () => {
  const scanner = resolveSomonAttributeValues({ rubricId: '3117', title: 'Автомобильный сканер OBD2 для диагностики' });
  assert.equal(scanner.values['tip-aksessuara'], '40');
  assert.deepEqual(scanner.missing, []);
  const charger = resolveSomonAttributeValues({ rubricId: '3117', title: 'Портативное зарядное устройство Type 2 для электромобиля' });
  assert.equal(charger.values['tip-aksessuara'], '30');
  const starter = resolveSomonAttributeValues({ rubricId: '3117', title: 'Пусковое устройство для автомобиля 12V' });
  assert.equal(starter.values['tip-aksessuara'], '100');
});

test('resolves car brand and part type for auto parts', () => {
  const result = resolveSomonAttributeValues({ rubricId: '3115', title: 'Зарядный кабель для Tesla Model 3' });
  assert.equal(result.values['marka-avtomobilya'], '30');
  assert.equal(result.values['tip-zapchasti'], '14');
  assert.deepEqual(result.missing, []);
});

test('configured constants and specification sources win', () => {
  const result = resolveSomonAttributeValues({
    rubricId: '3115',
    title: 'Деталь',
    specifications: { 'Марка авто': 'BYD' },
    configured: { 'marka-avtomobilya': 'spec:Марка авто', 'tip-zapchasti': 'const:2' },
  });
  assert.equal(result.values['marka-avtomobilya'], '23');
  assert.equal(result.values['tip-zapchasti'], '2');
  assert.equal(result.sources['tip-zapchasti'], 'configured');
});

test('ignores configured keys that do not exist in the rubric', () => {
  const result = resolveSomonAttributeValues({ rubricId: '2961', title: 'Мужские туфли', variantSizes: ['42'], configured: { tip: 'const:999' } });
  assert.equal(result.values.tip, '90');
});

test('resolves phone memory from title', () => {
  const required = getSomonRequiredSlugs('214');
  if (!required.includes('obem-pamyati')) return;
  const result = resolveSomonAttributeValues({ rubricId: '214', title: 'Смартфон 8/256 ГБ' });
  assert.equal(result.values['obem-pamyati'], '70');
});

test('unknown rubric returns nothing', () => {
  assert.deepEqual(resolveSomonAttributeValues({ rubricId: '0', title: 'x' }), { values: {}, sources: {}, missing: [] });
});
