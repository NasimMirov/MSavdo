import test from 'node:test';
import assert from 'node:assert/strict';
import { buildChatPrompt, chatTerms, cleanChatReply, rankChatKnowledge, rankChatProducts, type ChatCatalogItem } from './chatAssistant.ts';

const catalog: ChatCatalogItem[] = [
  { id: 1, title: 'Беспроводные наушники TWS Pro', category: 'Электроника', minPrice: 150, maxPrice: 150, inStock: true },
  { id: 2, title: 'Детская коляска 3 в 1', category: 'Детский мир', minPrice: 2400, maxPrice: 2900, inStock: false },
  { id: 3, title: 'Чехол для наушников', category: 'Аксессуары', minPrice: 0, maxPrice: 0, inStock: false },
];

test('chatTerms drops greetings and stems Russian forms', () => {
  assert.deepEqual(chatTerms('Здравствуйте! Есть наушников?'), ['наушн']);
  assert.deepEqual(chatTerms('коляска 3 в 1 цена'), ['коляс']);
  assert.deepEqual(chatTerms('iPhone 15'), ['iphon', '15']);
});

test('rankChatProducts prefers title matches and stock', () => {
  const ranked = rankChatProducts(catalog, 'нужны наушники');
  assert.deepEqual(ranked.map((item) => item.id), [1, 3]);
  assert.deepEqual(rankChatProducts(catalog, 'привет'), []);
});

test('rankChatKnowledge finds a similar earlier question', () => {
  const knowledge = [
    { id: 1, question: 'Сколько идёт доставка из Китая?', answer: '15–25 дней.' },
    { id: 2, question: 'Где вы находитесь?', answer: 'Душанбе.' },
  ];
  assert.deepEqual(rankChatKnowledge(knowledge, 'а доставка из китая долго?').map((item) => item.id), [1]);
});

test('buildChatPrompt lists products with links and maps roles', () => {
  const messages = buildChatPrompt({
    siteUrl: 'https://msavdo.shop', whatsapp: '992444431', catalogSize: 3, categories: ['Электроника'],
    products: [catalog[0]], knowledge: [],
    history: [{ role: 'customer', text: 'наушники есть?' }, { role: 'admin', text: 'Да' }, { role: 'customer', text: 'цена?' }],
  });
  assert.equal(messages[0].role, 'system');
  assert.match(messages[0].content, /https:\/\/msavdo\.shop\/\?product=1/);
  assert.match(messages[0].content, /150 сомони, в наличии/);
  assert.deepEqual(messages.slice(1).map((item) => item.role), ['user', 'assistant', 'user']);
});

test('cleanChatReply strips thinking, markdown and Chinese', () => {
  assert.equal(cleanChatReply('<think>x</think>## Ответ\n**Да**, есть 耳机'), 'Ответ\nДа, есть');
});
