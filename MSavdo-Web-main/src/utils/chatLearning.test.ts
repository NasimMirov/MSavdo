import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildChatsLearnPrompt, buildProductLearnPrompt, buildSkillLearnPrompt, buildWebLearnPrompt, CHAT_LEARN_MAX_ITEMS, CHAT_LEARN_TOPICS,
  chatLearnTopic, dushanbeDay, parseLearnedItems, parseLessonItems, SHOP_FACTS, trimWikiExtract,
} from './chatLearning';
import { buildChatPrompt, cleanProductSpecs, rankChatFaq, rankChatKnowledge, rankChatProducts, type ChatCatalogItem } from './chatAssistant';

test('learned items are validated, cleaned and capped', () => {
  const items = parseLearnedItems(JSON.stringify({
    items: [
      { question: 'Сколько дней доставка?', answer: 'Из Китая **20–35 дней**.' },
      { question: 'сколько дней доставка?', answer: 'дубликат' },
      { question: 'Мой номер 992 900 12 34 56', answer: 'Спасибо, записали.' },
      { question: 'ок', answer: 'слишком короткий вопрос' },
      { question: 'Скидка будет?', answer: 42 },
      { question: 'Хитой 你好 чанд руз?', answer: 'Аз Хитой 20–35 руз.' },
    ],
  }));
  assert.deepEqual(items, [
    { question: 'Сколько дней доставка?', answer: 'Из Китая 20–35 дней.' },
    { question: 'Хитой чанд руз?', answer: 'Аз Хитой 20–35 руз.' },
  ]);
  const many = Array.from({ length: 20 }, (_, index) => ({ question: `Вопрос номер ${index}`, answer: `Ответ номер ${index}` }));
  assert.equal(parseLearnedItems({ items: many }).length, CHAT_LEARN_MAX_ITEMS);
  assert.deepEqual(parseLearnedItems('not json'), []);
  assert.deepEqual(parseLearnedItems(null), []);
});

test('topics rotate and prompts carry the shop facts', () => {
  assert.equal(chatLearnTopic(0), CHAT_LEARN_TOPICS[0]);
  assert.equal(chatLearnTopic(CHAT_LEARN_TOPICS.length + 1), CHAT_LEARN_TOPICS[1]);
  const skill = buildSkillLearnPrompt(chatLearnTopic(3), 'Работаем с 9 до 21');
  assert.ok(skill[0].content.includes(SHOP_FACTS[1]));
  assert.ok(skill[0].content.includes('Работаем с 9 до 21'));
  assert.ok(skill[1].content.includes(CHAT_LEARN_TOPICS[3]));
  const chats = buildChatsLearnPrompt([{ id: 7, lines: [{ role: 'customer', text: 'Есть красный?' }, { role: 'admin', text: 'Да, есть.' }] }]);
  assert.ok(chats[1].content.includes('Клиент: Есть красный?\nМенеджер: Да, есть.'));
});

test('the customer chat prompt states the delivery facts', () => {
  const [system] = buildChatPrompt({ siteUrl: 'https://msavdo.shop', whatsapp: '992', catalogSize: 1, categories: [], products: [], knowledge: [], history: [] });
  assert.ok(system.content.includes('20–35 дней'));
  assert.ok(system.content.includes('Бохтара и Душанбе'));
});

test('learning day follows Dushanbe time', () => {
  assert.equal(dushanbeDay(Date.UTC(2026, 11, 5, 18, 59)), '2026-12-05');
  assert.equal(dushanbeDay(Date.UTC(2026, 11, 5, 19, 0)), '2026-12-06');
});

const catalog: ChatCatalogItem[] = [
  { id: 1, title: 'Кроссовки беговые', category: 'Обувь', minPrice: 300, maxPrice: 300, inStock: true, colors: ['черный', 'белый'], sizes: ['41', '42'] },
  { id: 2, title: 'Чехол для телефона', category: 'Аксессуары', minPrice: 50, maxPrice: 50, inStock: false, colors: ['красный'] },
  { id: 3, title: 'Смарт-очки AIMB-S1', category: 'Электроника', minPrice: 900, maxPrice: 900, inStock: false, specs: ['Материал: пластик'], description: 'Очки с Bluetooth и камерой' },
];

test('products are found by synonyms, colors and details', () => {
  assert.equal(rankChatProducts(catalog, 'пойафзол лозим')[0]?.id, 1);
  assert.equal(rankChatProducts(catalog, 'есть что-то сурх?')[0]?.id, 2);
  assert.equal(rankChatProducts(catalog, 'очки с bluetooth')[0]?.id, 3);
});

test('knowledge ranking drops the same question learned twice', () => {
  const ranked = rankChatKnowledge([
    { id: 1, question: 'Сколько дней доставка?', answer: 'a' },
    { id: 2, question: 'Доставка сколько дней?', answer: 'b' },
    { id: 3, question: 'Есть ли доставка в Худжанд?', answer: 'c' },
  ], 'сколько дней доставка в Худжанд', 4);
  assert.deepEqual(ranked.map((item) => item.id).sort(), [1, 3]);
  assert.equal(rankChatFaq([{ question: 'Как вернуть товар?', answer: 'По правилам.' }], 'хочу вернуть товар')[0]?.answer, 'По правилам.');
});

test('supplier noise is removed from specifications', () => {
  const specs = cleanProductSpecs(JSON.stringify([
    { name: 'Материал', value: 'Пластик + Металл' },
    { name: 'Количество заказов, размещенных за последние 30 дней', value: 'В пределах 100' },
    { name: 'Фото цвета: черный', value: 'https://cbu01.alicdn.com/img.jpg' },
    { name: '8+256Г', value: 'черный / 17.22 / 8.10 / 1.53' },
    { name: 'Размер экрана', value: 'другой' },
    { name: 'Время работы от батареи', value: '12 ч' },
  ]));
  assert.deepEqual(specs, ['Материал: Пластик + Металл', 'Время работы от батареи: 12 ч']);
  assert.deepEqual(cleanProductSpecs('not json'), []);
});

test('the chat prompt describes the viewed product and the site FAQ', () => {
  const [system] = buildChatPrompt({
    siteUrl: 'https://msavdo.shop', whatsapp: '992', catalogSize: 3, categories: [], products: catalog, knowledge: [], history: [],
    viewedProduct: catalog[2], faq: [{ question: 'Как оплатить?', answer: 'Наличными при получении.' }],
  });
  assert.ok(system.content.includes('Клиент сейчас смотрит товар: Смарт-очки AIMB-S1'));
  assert.ok(system.content.includes('Материал: пластик'));
  assert.ok(system.content.includes('Наличными при получении.'));
  assert.ok(system.content.includes('цвета: черный, белый'));
});

test('product and web lessons carry their data and never teach prices', () => {
  const product = buildProductLearnPrompt({ id: 3, title: 'Смарт-очки', category: 'Электроника', inStock: false, description: 'Очки с камерой', specs: ['Материал: пластик'], colors: ['черный'], sizes: [] }, 'https://msavdo.shop');
  assert.ok(product[1].content.includes('под заказ из Китая'));
  assert.ok(product[1].content.includes('https://msavdo.shop/?product=3'));
  const web = buildWebLearnPrompt('Хлопок', { title: 'Хлопок', text: 'Хлопок — натуральное волокно.', url: 'https://ru.wikipedia.org/wiki/Хлопок' });
  assert.ok(web[1].content.includes('натуральное волокно'));
  assert.deepEqual(parseLessonItems({ items: [
    { question: 'Сколько стоят очки?', answer: 'Очки стоят 900 сомони.' },
    { question: 'Какого цвета очки?', answer: 'Черные.' },
  ] }), [{ question: 'Какого цвета очки?', answer: 'Черные.' }]);
});

test('wikipedia extracts lose their reference tail', () => {
  const text = ['Хлопок — волокно.', '', '== Свойства ==', 'Прочный.', '', '== Примечания ==', '1. Ссылка'].join('\n');
  assert.equal(trimWikiExtract(text), ['Хлопок — волокно.', '', '', 'Свойства:', 'Прочный.'].join('\n').replace(/\n{3,}/g, '\n\n'));
});
