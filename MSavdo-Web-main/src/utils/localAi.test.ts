import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkLocalAi,
  extractEditableDescription,
  LocalAiError,
  proofreadDescriptionLocally,
  rankCategoriesLocally,
  suggestCategoryLocally,
  suggestTitleLocally,
} from './localAi.ts';

type Call = { url: string; body: any };

function mockOllama(replies: Array<string | ((body: any) => string)>, status = 200) {
  const calls: Call[] = [];
  const fetcher = (async (url: string, init?: RequestInit) => {
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    calls.push({ url: String(url), body });
    const next = replies.shift();
    const content = typeof next === 'function' ? next(body) : next;
    return new Response(JSON.stringify({ message: { content } }), { status });
  }) as typeof fetch;
  return { fetcher, calls };
}

const TEMPLATE = [
  'Дар анбор мавҷуд нест. Мӯҳлати расонидан 15–35 рӯз аст.',
  'Тавсифи маҳсулот:\nПрибор барои проверки реле DW960. Категория: молҳои автомобилӣ',
  'Нет в наличии. Доставка занимает 15–35 дней.',
  'Описание товара:\nНовый прибор для проверки и ремонта автомобильных реле, детектор неисправностей для 5. Подробные',
  'Категория: Автотовары и автоаксессуары',
  'Характеристики:\n• Модель: DW960',
  'Барои фармоиш додани ин ва дигар маҳсулоти гуногун ба M.Savdo муроҷиат кунед.',
  'Заказывайте этот и другие различные товары в M.Savdo — мы доставляем их до вашего дома по всему Таджикистану.',
].join('\n\n');

test('chat requests never override num_ctx and disable thinking', async () => {
  const { fetcher, calls } = mockOllama([JSON.stringify({ title: 'Тестер автомобильных реле DW960' })]);
  await suggestTitleLocally({ title: 'DW960 relay tester' }, fetcher);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].body.think, false);
  assert.equal(calls[0].body.stream, false);
  assert.equal('num_ctx' in calls[0].body.options, false);
});

test('title suggestions with Chinese characters are rejected', async () => {
  const { fetcher } = mockOllama([JSON.stringify({ title: 'Тестер реле 继电器 DW960' })]);
  await assert.rejects(suggestTitleLocally({ title: 'DW960' }, fetcher), LocalAiError);
});

test('403 from Ollama explains OLLAMA_ORIGINS', async () => {
  const fetcher = (async () => new Response('', { status: 403 })) as unknown as typeof fetch;
  const status = await checkLocalAi(fetcher, true);
  assert.equal(status.available, false);
  assert.match(status.error, /OLLAMA_ORIGINS/);
});

test('only the free Russian text of a generated description is editable', () => {
  assert.equal(
    extractEditableDescription(TEMPLATE).text,
    'Новый прибор для проверки и ремонта автомобильных реле, детектор неисправностей для 5. Подробные',
  );
});

test('proofreading keeps the bilingual template byte-for-byte', async () => {
  const { fetcher, calls } = mockOllama(['[[1]]\nНовый прибор для проверки и ремонта автомобильных реле, детектор неисправностей на 5 линий.\n[[2]]\nМодель: DW960']);
  const result = await proofreadDescriptionLocally(TEMPLATE, fetcher);
  assert.equal(calls.length, 1, 'the local model only gets the Russian blocks');
  assert.doesNotMatch(calls[0].body.messages[1].content, /Барои фармоиш|Тавсифи маҳсулот|молҳои/);
  assert.equal(result.description, TEMPLATE.replace(
    'детектор неисправностей для 5. Подробные',
    'детектор неисправностей на 5 линий.',
  ));
  assert.deepEqual({ changed: result.changed, total: result.total }, { changed: 1, total: 2 });
});

test('template-only descriptions are returned unchanged without calling the model', async () => {
  const templateOnly = TEMPLATE
    .replace(/\n\nОписание товара:[^]*?(?=\n\nКатегория:)/, '')
    .replace(/\n\nХарактеристики:[^]*?(?=\n\nБарои)/, '');
  const { fetcher, calls } = mockOllama([]);
  const result = await proofreadDescriptionLocally(templateOnly, fetcher);
  assert.equal(calls.length, 0);
  assert.equal(result.description, templateOnly);
  assert.equal(result.total, 0);
});

test('category is chosen in two short steps and includes classifier hints', async () => {
  const categories = [
    { path: 'Электроника / Телефоны и связь / Мобильные телефоны / Samsung', rubric_id: 1 },
    { path: 'Электроника / Телефоны и связь / Аксессуары для телефонов', rubric_id: 2 },
    { path: 'Транспорт / Запчасти и аксессуары / Автоэлектроника', rubric_id: 3 },
    { path: 'Дом и сад / Инструменты / Электроинструменты', rubric_id: 4 },
  ];
  const { fetcher, calls } = mockOllama([
    (body) => {
      const content = body.messages[1].content as string;
      const line = content.split('\n').find((row: string) => row.endsWith('Транспорт / Запчасти и аксессуары'))!;
      return JSON.stringify({ item: 'тестер реле', groups: [Number(line.split(':')[0])] });
    },
    (body) => {
      const content = body.messages[1].content as string;
      assert.match(content, /Дом и сад \/ Инструменты \/ Электроинструменты/, 'classifier hint must be offered');
      assert.doesNotMatch(content, /Мобильные телефоны/);
      const line = content.split('\n').find((row: string) => row.endsWith('Автоэлектроника'))!;
      return JSON.stringify({ indices: [Number(line.split(':')[0]), 999], confidence: 0.9 });
    },
  ]);
  const result = await suggestCategoryLocally(
    { title: 'Тестер автомобильных реле DW960' },
    categories,
    ['Дом и сад / Инструменты / Электроинструменты'],
    fetcher,
  );
  assert.equal(calls.length, 2);
  assert.deepEqual(result, { path: categories[2].path, rubric_id: 3, confidence: 0.9, item: 'тестер реле' });
});

test('category ranking returns several similar options, best first', async () => {
  const categories = [
    { path: 'Электроника / Аудиотехника / Наушники', rubric_id: 10 },
    { path: 'Электроника / Аудиотехника / Колонки', rubric_id: 11 },
    { path: 'Электроника / Аудиотехника / Другое', rubric_id: 12 },
    { path: 'Дом и сад / Мебель / Столы', rubric_id: 13 },
  ];
  const { fetcher } = mockOllama([
    JSON.stringify({ item: 'наушники', groups: [0] }),
    (body) => {
      const lines = (body.messages[1].content as string).split('\n');
      const find = (suffix: string) => Number(lines.find((row: string) => row.endsWith(suffix))!.split(':')[0]);
      return JSON.stringify({ indices: [find('Наушники'), find('Другое'), find('Наушники')], confidence: 0.8 });
    },
  ]);
  const ranking = await rankCategoriesLocally({ title: 'Беспроводные наушники TWS' }, categories, [], fetcher);
  assert.deepEqual(ranking.ranked.map((category) => category.rubric_id), [10, 12]);
  assert.equal(ranking.item, 'наушники');
});
