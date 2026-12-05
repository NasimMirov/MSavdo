// Continuous self-training of the chat AI: whenever no customer waits, the local AI (Ollama on the owner's laptop)
// turns the shop's real chats, the catalog's products, reference articles from the internet (Wikipedia) and a rotating
// set of customer-service topics into question/answer pairs for the knowledge base (`chat_knowledge`).
// Pure functions: the server builds tasks and checks results with them.

import type { OllamaMessage } from './chatAssistant';

/** Facts the shop states everywhere (Somon listings, site). The AI may rely on them; anything else goes to the manager. */
export const SHOP_FACTS = [
  'Товары «в наличии» лежат на складе в Душанбе.',
  'Товары «под заказ» привозятся из Китая за 20–35 дней.',
  'Лёгкие товары (до 5 кг) можно привезти авиадоставкой за 7–15 дней; условия авиадоставки уточняет менеджер.',
  'Цена на сайте окончательная, доставка бесплатная до Бохтара и Душанбе.',
  'Заказать можно на сайте (корзина → оформить заказ) или написав менеджеру в WhatsApp.',
];

/**
 * Learning runs all day whenever no customer waits: new chats first, then lessons in rotation —
 * one product of the catalog, one reference article from the internet (Wikipedia), one customer-service skill.
 * A short pause between lessons keeps the laptop cool and free; the daily cap only stops a runaway loop.
 */
export const CHAT_LEARN_TASKS_PER_DAY = 240;
export const CHAT_LEARN_GAP_MS = 90_000;
export const CHAT_LEARN_MAX_ITEMS = 8;
export type ChatLearnKind = 'chats' | 'skill' | 'product' | 'web';
export const CHAT_LEARN_ROTATION: Array<Exclude<ChatLearnKind, 'chats'>> = ['product', 'web', 'skill'];

/** General buyer knowledge looked up on the internet in rotation, together with the catalog's own sections. */
export const CHAT_WEB_TOPICS = [
  'Размер одежды', 'Размер обуви', 'Хлопок', 'Полиэстер', 'Натуральная кожа', 'Искусственная кожа', 'Нержавеющая сталь',
  'Литий-ионный аккумулятор', 'Bluetooth', 'Беспроводные наушники', 'Смартфон', 'Умные часы', 'Внешний аккумулятор',
  'USB Type-C', 'Wi-Fi', 'Светодиодная лампа', 'Пылесос', 'Мультиварка', 'Блендер', 'Электрический чайник',
  'Детское автокресло', 'Игрушка', 'Рюкзак', 'Солнцезащитные очки', 'Парфюмерия', 'Косметика', 'Шерсть', 'Шёлк',
  'Посуда', 'Антипригарное покрытие', 'Видеорегистратор', 'Камера видеонаблюдения', 'Ноутбук', 'Компьютерная мышь',
  'Клавиатура', 'Монитор', 'Принтер', 'Велосипед', 'Самокат', 'Палатка', 'Навруз', 'Таджикская свадьба',
];

/** Prices change, so product lessons must not teach them. */
const PRICE_WORDS = /(сомони|смн|tjs|\bсом\b|\$|доллар|юан|рубл)/i;

/** Customer-service skills, trained one per task in rotation (about a week per round). */
export const CHAT_LEARN_TOPICS = [
  'приветствие и первый ответ клиенту, который просто написал «салом» или «здравствуйте»',
  'клиент спрашивает срок доставки товара под заказ из Китая',
  'клиент спрашивает, почему так долго везут, и сомневается',
  'клиент спрашивает про авиадоставку и как быстрее получить товар',
  'клиент спрашивает, есть ли доставка в его город (Бохтар, Душанбе, Худжанд, Куляб и другие)',
  'клиент говорит «дорого» или просит скидку',
  'клиент сравнивает цену с другим магазином или с Somon',
  'клиент не знает свой размер одежды или обуви и просит помочь выбрать',
  'клиент спрашивает про цвет, материал и качество товара по фото',
  'клиент боится, что товар не придёт или будет не таким, как на фото',
  'клиент спрашивает, как оформить заказ на сайте шаг за шагом',
  'клиент спрашивает про оплату (наличные, перевод) — без приёма номеров карт в чате',
  'клиент хочет вернуть или обменять товар',
  'клиент спрашивает, где сейчас его заказ',
  'клиент хочет купить оптом или несколько штук',
  'клиент пишет на таджикском языке — ответ на таджикском',
  'клиент пишет смешанно на русском и таджикском или с ошибками',
  'клиент раздражён или грубит — спокойный вежливый ответ',
  'клиент ищет товар, которого нет в каталоге — предложить похожее или привезти под заказ',
  'клиент спрашивает про оригинал или копию (бренды)',
  'клиент спрашивает гарантию на электронику',
  'клиент просит фото или видео товара',
  'клиент спрашивает подарок к празднику (Навруз, день рождения, свадьба)',
  'клиент долго думает — мягко помочь принять решение без давления',
  'клиент спрашивает, можно ли забрать товар самому',
  'клиент благодарит и прощается — оставить хорошее впечатление',
  'клиент спрашивает номер телефона или WhatsApp менеджера',
  'клиент спрашивает про товары для детей и безопасность',
  'клиент спрашивает про сезонные товары (зима, лето) и успеет ли доставка',
  'клиент просит связаться с живым человеком',
];

export type ChatLearnTranscript = { id: number; lines: Array<{ role: 'customer' | 'admin'; text: string }> };

/** JSON schema passed to Ollama (`format`) so the small model answers with valid JSON. */
export const CHAT_LEARN_FORMAT = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: { question: { type: 'string' }, answer: { type: 'string' } },
        required: ['question', 'answer'],
      },
    },
  },
  required: ['items'],
};

const RULES = [
  'Ответы — от лица магазина M.Savdo: вежливо, коротко (1–3 предложения), на языке вопроса (русский или таджикский).',
  'Опирайся только на факты магазина ниже. Не выдумывай цены, скидки, адреса, сроки и обещания, которых нет в фактах.',
  'Если для ответа не хватает фактов — ответ должен предлагать уточнить у менеджера в WhatsApp.',
  'Никогда не проси номера карт, пароли и коды.',
  'Верни только JSON вида {"items":[{"question":"...","answer":"..."}]}.',
];

function factsBlock(instructions: string): string {
  const owner = instructions.trim() ? `\nУказания владельца магазина:\n${instructions.trim().slice(0, 2000)}` : '';
  return `Факты магазина:\n- ${SHOP_FACTS.join('\n- ')}${owner}`;
}

export function chatLearnTopic(index: number): string {
  const size = CHAT_LEARN_TOPICS.length;
  return CHAT_LEARN_TOPICS[((Math.trunc(index) % size) + size) % size];
}

/** Prompt that turns one topic into realistic customer questions with ideal shop answers. */
export function buildSkillLearnPrompt(topic: string, instructions = ''): OllamaMessage[] {
  return [
    { role: 'system', content: `Ты — опытный старший менеджер интернет-магазина M.Savdo (Таджикистан) и обучаешь консультанта.\n${RULES.join('\n')}\n\n${factsBlock(instructions)}` },
    { role: 'user', content: `Тема: ${topic}.\nНапиши ${CHAT_LEARN_MAX_ITEMS - 3} разных реальных сообщений клиентов на эту тему (часть на русском, часть на таджикском, как пишут в мессенджерах) и лучший ответ магазина на каждое.` },
  ];
}

/** Prompt that turns real chats (customer ↔ manager) into general reusable question/answer pairs. */
export function buildChatsLearnPrompt(transcripts: ChatLearnTranscript[], instructions = ''): OllamaMessage[] {
  const text = transcripts.map((chat) => `Чат ${chat.id}:\n${chat.lines.map((line) => `${line.role === 'admin' ? 'Менеджер' : 'Клиент'}: ${line.text.slice(0, 500)}`).join('\n')}`).join('\n\n');
  return [
    { role: 'system', content: `Ты разбираешь переписку магазина M.Savdo с клиентами и составляешь базу знаний для консультанта.\n${RULES.join('\n')}\nОтветы менеджера — правда магазина: бери факты из них. Пропускай личные данные (имена, телефоны, адреса) и разовые детали конкретного заказа.\n\n${factsBlock(instructions)}` },
    { role: 'user', content: `${text.slice(0, 12000)}\n\nСоставь до ${CHAT_LEARN_MAX_ITEMS} общих вопросов клиентов и ответов магазина, полезных для будущих клиентов.` },
  ];
}

export type ChatLearnProduct = {
  id: number; title: string; category: string; inStock: boolean; description: string; specs: string[]; colors: string[]; sizes: string[];
};

/** Prompt that turns one catalog product into the questions customers ask about it, answered from its own data. */
export function buildProductLearnPrompt(product: ChatLearnProduct, siteUrl: string, instructions = ''): OllamaMessage[] {
  const data = [
    `Товар: ${product.title.slice(0, 200)}`,
    product.category ? `Раздел: ${product.category}` : '',
    `Наличие: ${product.inStock ? 'в наличии на складе в Душанбе' : 'под заказ из Китая'}`,
    product.colors.length ? `Цвета: ${product.colors.slice(0, 15).join(', ')}` : '',
    product.sizes.length ? `Размеры/варианты: ${product.sizes.slice(0, 20).join(', ')}` : '',
    product.specs.length ? `Характеристики:\n- ${product.specs.slice(0, 15).join('\n- ')}` : '',
    product.description ? `Описание: ${product.description.slice(0, 2500)}` : '',
    `Ссылка: ${siteUrl}/?product=${product.id}`,
  ].filter(Boolean).join('\n');
  return [
    { role: 'system', content: `Ты — опытный менеджер интернет-магазина M.Savdo (Таджикистан) и готовишь консультанта к вопросам о товаре.\n${RULES.join('\n')}\nО товаре бери только данные ниже. Цены не упоминай совсем (они меняются). В каждом вопросе называй товар коротко (2–4 слова), чтобы вопрос был понятен без контекста. В ответ можно добавить ссылку на товар.\n\n${factsBlock(instructions)}` },
    { role: 'user', content: `${data}\n\nНапиши ${CHAT_LEARN_MAX_ITEMS - 2} вопросов, которые клиенты реально задают про этот товар (часть на русском, часть на таджикском): характеристики, цвета, размеры, для кого подходит, наличие и срок, как заказать — и точный ответ магазина на каждый.` },
  ];
}

/** Prompt that turns a reference article from the internet into buyer advice the consultant can give. */
export function buildWebLearnPrompt(topic: string, article: { title: string; text: string; url: string }, instructions = ''): OllamaMessage[] {
  return [
    { role: 'system', content: `Ты — эксперт-консультант интернет-магазина M.Savdo (Таджикистан) и учишь консультанта полезным знаниям для покупателей.\n${RULES.join('\n')}\nЗнания о самих вещах (как выбрать, материалы, размеры, уход, отличия, безопасность) бери только из справочной статьи ниже. Условия магазина (доставка, цены, наличие) — только из фактов магазина. Цены не упоминай.\n\n${factsBlock(instructions)}` },
    { role: 'user', content: `Тема: ${topic}\nСправочная статья «${article.title}» (${article.url}):\n${article.text.slice(0, 6000)}\n\nСоставь ${CHAT_LEARN_MAX_ITEMS - 2} полезных вопросов покупателя на эту тему (часть на русском, часть на таджикском) и короткий понятный ответ-совет консультанта на каждый.` },
  ];
}

const CJK = /[㐀-鿿豈-﫿]/g;
const CARD_OR_PHONE = /\d[\d\s-]{8,}\d/;

/** Product and web lessons: like parseLearnedItems, minus answers that state a price. */
export function parseLessonItems(value: unknown): Array<{ question: string; answer: string }> {
  return parseLearnedItems(value).filter((item) => !PRICE_WORDS.test(item.answer));
}

/** Validates what the model returned: at most CHAT_LEARN_MAX_ITEMS clean, distinct, non-empty pairs. */
export function parseLearnedItems(value: unknown): Array<{ question: string; answer: string }> {
  let data = value;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch { return []; }
  }
  const list = Array.isArray(data) ? data : (data && typeof data === 'object' ? (data as { items?: unknown }).items : null);
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const result: Array<{ question: string; answer: string }> = [];
  for (const entry of list) {
    if (!entry || typeof entry !== 'object') continue;
    const clean = (text: unknown, max: number) => (typeof text === 'string' ? text : '')
      .replace(CJK, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\s+/g, ' ').trim().slice(0, max);
    const question = clean((entry as { question?: unknown }).question, 300);
    const answer = clean((entry as { answer?: unknown }).answer, 800);
    if (question.length < 3 || answer.length < 5) continue;
    // Personal numbers from real chats must not become shop answers.
    if (CARD_OR_PHONE.test(question) || CARD_OR_PHONE.test(answer)) continue;
    const key = question.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ question, answer });
    if (result.length >= CHAT_LEARN_MAX_ITEMS) break;
  }
  return result;
}

/** Calendar day in Dushanbe (UTC+5): the learning quota resets at local midnight. */
export function dushanbeDay(now = Date.now()): string {
  return new Date(now + 5 * 60 * 60_000).toISOString().slice(0, 10);
}

/** A Wikipedia plain-text extract without the reference tail (see also, notes, literature, links), cut to size. */
export function trimWikiExtract(text: string, max = 6000): string {
  const tail = text.search(/\n==+\s*(См\. также|Примечания|Литература|Ссылки|Источники|See also|References|External links)\s*==+/i);
  return (tail > 0 ? text.slice(0, tail) : text)
    .replace(/^==+\s*(.+?)\s*==+$/gm, '\n$1:')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max);
}
