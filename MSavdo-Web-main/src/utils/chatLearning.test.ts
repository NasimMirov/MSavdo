import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildChatsLearnPrompt, buildSkillLearnPrompt, CHAT_LEARN_MAX_ITEMS, CHAT_LEARN_TOPICS, chatLearnTopic, dushanbeDay,
  parseLearnedItems, SHOP_FACTS,
} from './chatLearning';
import { buildChatPrompt } from './chatAssistant';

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
