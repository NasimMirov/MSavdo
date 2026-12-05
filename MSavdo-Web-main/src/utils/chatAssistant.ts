// Customer chat assistant: picks the products and the learned answers that fit a customer message
// and builds the prompt the local AI (Ollama on the owner's laptop) answers with.
// Pure functions: the server runs them, the tests check them.

import { SHOP_FACTS } from './chatLearning';

export type ChatCatalogItem = {
  id: number;
  title: string;
  category: string;
  minPrice: number;
  maxPrice: number;
  inStock: boolean;
  /** Plain-text description excerpt. */
  description?: string;
  /** Useful specifications ("Материал: хлопок"), supplier noise removed. */
  specs?: string[];
  colors?: string[];
  sizes?: string[];
  brand?: string;
  weightKg?: number;
};

export type ChatFaqItem = { question: string; answer: string };

export type ChatKnowledgeItem = { id: number; question: string; answer: string; uses?: number };
export type ChatHistoryItem = { role: 'customer' | 'ai' | 'admin'; text: string };
export type OllamaMessage = { role: 'system' | 'user' | 'assistant'; content: string };

const STOP_WORDS = new Set([
  // ru
  'это', 'как', 'что', 'где', 'когда', 'для', 'или', 'так', 'там', 'тут', 'есть', 'нет', 'его', 'она', 'они', 'мне', 'меня',
  'вас', 'вам', 'нам', 'наш', 'ваш', 'все', 'всё', 'еще', 'ещё', 'уже', 'только', 'можно', 'нужно', 'надо', 'будет', 'если',
  'чтобы', 'какой', 'какая', 'какие', 'сколько', 'стоит', 'цена', 'пожалуйста', 'здравствуйте', 'привет', 'добрый', 'день',
  'вечер', 'утро', 'спасибо', 'хочу', 'хотел', 'хотела', 'подскажите', 'скажите', 'у', 'вы', 'ли', 'бы', 'по', 'на', 'из',
  'про', 'при', 'без', 'над', 'под', 'того', 'тоже', 'очень', 'товар', 'товары', 'интересует', 'интересно', 'ассаламу', 'алайкум',
  // tj
  'салом', 'чӣ', 'чи', 'чанд', 'аст', 'ҳаст', 'нест', 'барои', 'дар', 'ва', 'бо', 'мехоҳам', 'лутфан', 'рахмат', 'раҳмат',
  // en
  'the', 'and', 'for', 'you', 'have', 'price', 'how', 'what', 'hello',
]);

export function normalizeChatText(text: string): string {
  return text.normalize('NFKC').toLocaleLowerCase('ru').replace(/ё/g, 'е');
}

// Same things, other words (ru / tj / en): a customer who writes «пойафзол» also means shoes.
const SYNONYM_GROUPS: string[][] = [
  ['телефон', 'смартфон', 'мобильный', 'phone', 'iphone', 'андроид', 'android'],
  ['наушники', 'гарнитура', 'airpods', 'эйрподс', 'earbuds', 'headphones'],
  ['обувь', 'кроссовки', 'туфли', 'ботинки', 'сапоги', 'пойафзол', 'пояфзол', 'shoes', 'sneakers'],
  ['одежда', 'либос', 'clothes'],
  ['часы', 'соат', 'watch'],
  ['детский', 'ребенок', 'кудак', 'бача', 'kids', 'baby', 'игрушка', 'бозича'],
  ['женский', 'женщина', 'занона', 'women'],
  ['мужской', 'мужчина', 'мардона'],
  ['сумка', 'рюкзак', 'халта', 'bag', 'кошелек'],
  ['доставка', 'привезти', 'везут', 'расонидан', 'дастрас', 'delivery'],
  ['цена', 'стоимость', 'нарх', 'дешевый', 'скидка', 'тахфиф', 'price'],
  ['зарядка', 'зарядное', 'кабель', 'charger', 'адаптер', 'пауэрбанк', 'powerbank'],
  ['компьютер', 'ноутбук', 'laptop', 'клавиатура', 'мышка'],
  ['кухня', 'ошхона', 'посуда'],
  ['машина', 'автомобиль', 'мошин'],
  ['красный', 'сурх', 'red'], ['черный', 'сиёх', 'сиях', 'black'], ['белый', 'сафед', 'white'],
  ['синий', 'кабуд', 'blue'], ['зеленый', 'сабз', 'green'],
];
const SYNONYMS = new Map<string, string[]>();
for (const group of SYNONYM_GROUPS) {
  const stems = [...new Set(group.map((word) => Array.from(normalizeChatText(word)).slice(0, 5).join('')))];
  for (const stem of stems) SYNONYMS.set(stem, [...new Set([...(SYNONYMS.get(stem) || []), ...stems])]);
}

/** Message stems plus their synonyms (for finding products and answers). */
export function expandedChatTerms(text: string): string[] {
  const terms = new Set<string>();
  for (const term of chatTerms(text)) {
    terms.add(term);
    for (const synonym of SYNONYMS.get(term) || []) terms.add(synonym);
  }
  return [...terms];
}

/** Word stems of a message: inflected Russian forms share the first five letters (наушники, наушников → наушн). */
export function chatTerms(text: string): string[] {
  const words = normalizeChatText(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const terms = new Set<string>();
  for (const word of words) {
    if (STOP_WORDS.has(word)) continue;
    const isNumber = /^\p{N}+$/u.test(word);
    if (!isNumber && Array.from(word).length < 3) continue;
    if (isNumber && word.length < 2) continue;
    terms.add(isNumber ? word : Array.from(word).slice(0, 5).join(''));
  }
  return [...terms].slice(0, 24);
}

/** Products whose title, category, colors, brand or details share the most stems with the message, best first. */
export function rankChatProducts(items: ChatCatalogItem[], message: string, limit = 8): ChatCatalogItem[] {
  const own = new Set(chatTerms(message));
  const terms = expandedChatTerms(message);
  if (!terms.length) return [];
  const scored: Array<{ item: ChatCatalogItem; score: number }> = [];
  for (const item of items) {
    const title = normalizeChatText(`${item.title} ${item.brand || ''}`);
    const category = normalizeChatText(item.category);
    const variants = normalizeChatText([...(item.colors || []), ...(item.sizes || [])].join(' '));
    const details = normalizeChatText(`${(item.specs || []).join(' ')} ${item.description || ''}`);
    let score = 0;
    for (const term of terms) {
      // A synonym counts a little less than the customer's own word.
      const weight = own.has(term) ? 1 : 0.75;
      if (title.includes(term)) score += 2 * weight;
      else if (category.includes(term)) score += weight;
      else if (variants.includes(term)) score += weight;
      else if (details.includes(term)) score += 0.5 * weight;
    }
    if (score > 0) scored.push({ item, score: score + (item.inStock ? 0.5 : 0) });
  }
  return scored.sort((a, b) => b.score - a.score || a.item.id - b.item.id).slice(0, limit).map((entry) => entry.item);
}

/** Learned answers whose question is closest to the message (stem overlap), best first. */
export function rankChatKnowledge(items: ChatKnowledgeItem[], message: string, limit = 4): ChatKnowledgeItem[] {
  const ownSize = chatTerms(message).length;
  const terms = new Set(expandedChatTerms(message));
  if (!ownSize) return [];
  const scored: Array<{ item: ChatKnowledgeItem; score: number; key: string }> = [];
  for (const item of items) {
    const questionTerms = new Set(chatTerms(item.question));
    if (!questionTerms.size) continue;
    let shared = 0;
    for (const term of questionTerms) if (terms.has(term)) shared += 1;
    if (!shared) continue;
    const score = Math.min(1, shared / Math.sqrt(questionTerms.size * ownSize)) + Math.min(item.uses || 0, 20) * 0.005;
    if (score >= 0.3) scored.push({ item, score, key: [...questionTerms].sort().join(' ') });
  }
  // The same question learned twice (same words, other order) takes one place, not two.
  const seen = new Set<string>();
  const result: ChatKnowledgeItem[] = [];
  for (const entry of scored.sort((a, b) => b.score - a.score)) {
    if (seen.has(entry.key)) continue;
    seen.add(entry.key);
    result.push(entry.item);
    if (result.length >= limit) break;
  }
  return result;
}

/** FAQ entries of the site that fit the message (scored like learned answers). */
export function rankChatFaq(items: ChatFaqItem[], message: string, limit = 3): ChatFaqItem[] {
  const indexed = items.map((item, index) => ({ id: index, question: item.question, answer: item.answer }));
  return rankChatKnowledge(indexed, message, limit).map((item) => items[item.id]);
}

// Supplier (1688) noise in specifications: sales stats, photos, licences, logistics, dropshipping.
const SPEC_NOISE = /(заказ|дистрибь|дропшип|платформ|лиценз|сертифик|сч[её]т|накладн|oem|экспорт|франчайз|агентств|номер товара|фото|доставк|запатент|ставка|показатель|регион|авторизац|дата запуска|время выпуска|категория товара|место происхождения|бренды для|послепродаж|целевая аудитория|метод обработки|баран|подходит для подарков)/i;

/** Readable specifications from the stored JSON ([{name, value}]): supplier noise dropped, short values only. */
export function cleanProductSpecs(raw: unknown, max = 12): string[] {
  let list: unknown = raw;
  if (typeof raw === 'string') {
    try { list = JSON.parse(raw); } catch { return []; }
  }
  if (!Array.isArray(list)) return [];
  const result: string[] = [];
  const seen = new Set<string>();
  for (const entry of list) {
    if (!entry || typeof entry !== 'object') continue;
    const name = String((entry as { name?: unknown }).name ?? '').replace(/\s+/g, ' ').trim();
    const value = String((entry as { value?: unknown }).value ?? '').replace(/\s+/g, ' ').trim();
    if (!name || !value || name.length > 40 || value.length > 90) continue;
    if (/https?:|\.(jpe?g|png|webp)\b/i.test(value) || SPEC_NOISE.test(name) || SPEC_NOISE.test(value)) continue;
    // Placeholders and packed variant tables ("черный / 17.22 / 8.10 / 1.53") say nothing to a customer.
    if (/^(другой|нет|никто|нет в наличии|обратитесь.*|-)$/i.test(value) || (value.match(/\//g) || []).length >= 2) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(`${name}: ${value}`);
    if (result.length >= max) break;
  }
  return result;
}

function productDetails(item: ChatCatalogItem, full: boolean): string {
  const parts: string[] = [];
  if (item.colors?.length) parts.push(`цвета: ${item.colors.slice(0, full ? 12 : 6).join(', ')}`);
  if (item.sizes?.length) parts.push(`размеры: ${item.sizes.slice(0, full ? 16 : 8).join(', ')}`);
  if (item.brand) parts.push(`бренд: ${item.brand}`);
  if (item.weightKg && item.weightKg > 0) parts.push(`вес до ${item.weightKg} кг`);
  if (item.specs?.length) parts.push(item.specs.slice(0, full ? 12 : 4).join('; '));
  return parts.join('; ');
}

export function chatPriceLabel(item: Pick<ChatCatalogItem, 'minPrice' | 'maxPrice'>): string {
  if (!(item.minPrice > 0)) return 'цена по запросу';
  const from = item.maxPrice > item.minPrice ? 'от ' : '';
  return `${from}${Math.round(item.minPrice).toLocaleString('ru-RU')} сомони`;
}

export function buildChatPrompt(input: {
  siteUrl: string;
  whatsapp: string;
  catalogSize: number;
  categories: string[];
  products: ChatCatalogItem[];
  knowledge: ChatKnowledgeItem[];
  history: ChatHistoryItem[];
  instructions?: string;
  /** The product page the customer opened the chat from. */
  viewedProduct?: ChatCatalogItem | null;
  /** FAQ entries of the site that fit the question. */
  faq?: ChatFaqItem[];
  /** Excerpt of the site rules (only when the owner wrote them). */
  rules?: string;
}): OllamaMessage[] {
  const link = (item: ChatCatalogItem) => `${input.siteUrl}/?product=${item.id}`;
  const stockLabel = (item: ChatCatalogItem) => (item.inStock ? 'в наличии в Душанбе' : 'под заказ');
  const viewed = input.viewedProduct || null;
  const productLines = input.products.filter((item) => item.id !== viewed?.id).map((item) => {
    const details = productDetails(item, false);
    return `- ${item.title.slice(0, 140)} — ${chatPriceLabel(item)}, ${stockLabel(item)}${details ? ` (${details.slice(0, 300)})` : ''} — ${link(item)}`;
  }).join('\n');
  const viewedDetails = viewed ? productDetails(viewed, true) : '';
  const viewedBlock = viewed ? [
    `Клиент сейчас смотрит товар: ${viewed.title.slice(0, 200)} — ${chatPriceLabel(viewed)}, ${stockLabel(viewed)} — ${link(viewed)}`,
    viewed.category ? `Раздел: ${viewed.category}` : '',
    viewedDetails ? `Характеристики: ${viewedDetails}` : '',
    viewed.description ? `Описание: ${viewed.description.slice(0, 1200)}` : '',
    'Вопросы «а он / а это / сколько стоит» без названия товара — про этот товар.',
  ].filter(Boolean).join('\n') : '';
  const knowledgeLines = input.knowledge.map((item) => `Вопрос: ${item.question.slice(0, 300)}\nОтвет магазина: ${item.answer.slice(0, 600)}`).join('\n\n');
  const faqLines = (input.faq || []).map((item) => `Вопрос: ${item.question.slice(0, 300)}\nОтвет: ${item.answer.slice(0, 700)}`).join('\n\n');
  const system = [
    'Ты — опытный и дружелюбный консультант интернет-магазина M.Savdo (Таджикистан, Душанбе). Твоя цель — помочь клиенту выбрать подходящий товар и оформить заказ.',
    'Пиши коротко (1–4 предложения, без длинных списков), живо и по делу, на языке клиента: русский, таджикский (кириллицей) или английский. Если клиент пишет смешанно — отвечай на том языке, которого в сообщении больше.',
    'Как работать: 1) пойми, что нужно клиенту; если запрос размытый — задай один уточняющий вопрос (для чего, размер, цвет, бюджет); 2) предложи 1–3 подходящих товара из данных ниже со ссылками и коротко объясни, чем они подходят; 3) скажи, в наличии товар или под заказ, и подскажи, как оформить заказ.',
    'О товарах, ценах, наличии, сроках, скидках и гарантиях говори только то, что есть в данных ниже — не выдумывай. Если чего-то нет в данных — честно скажи и предложи уточнить у менеджера в WhatsApp. Общие советы по выбору (как подобрать размер, на что смотреть) давать можно.',
    `Факты магазина (главные, важнее остальных данных): ${SHOP_FACTS.join(' ')} Остальные условия (оплата, возврат, точная дата) уточняет менеджер.`,
    'Чтобы заказать, клиент открывает товар по ссылке, выбирает вариант, добавляет в корзину и оформляет заказ, или пишет менеджеру в WhatsApp.',
    'Не проси и не принимай номера карт, пароли и коды. Если клиент просит живого человека — дай WhatsApp менеджера.',
    `Сайт: ${input.siteUrl}. WhatsApp менеджера: +${input.whatsapp}. В каталоге ${input.catalogSize} товаров.`,
    input.categories.length ? `Разделы каталога: ${input.categories.slice(0, 40).join(', ')}.` : '',
    viewedBlock,
    productLines
      ? `Подходящие товары из каталога:\n${productLines}`
      : (viewed ? '' : 'Подходящих товаров по этому вопросу не найдено — уточни, что ищет клиент, или предложи открыть каталог; товар, которого нет на сайте, менеджер может привезти под заказ.'),
    knowledgeLines ? `Как магазин уже отвечал на похожие вопросы (используй эти факты):\n${knowledgeLines}` : '',
    faqLines ? `Из раздела «Вопросы и ответы» сайта:\n${faqLines}` : '',
    input.rules?.trim() ? `Из правил сервиса:\n${input.rules.trim().slice(0, 1500)}` : '',
    input.instructions?.trim() ? `Указания владельца магазина (выполняй их):\n${input.instructions.trim().slice(0, 2000)}` : '',
  ].filter(Boolean).join('\n\n');
  const messages: OllamaMessage[] = [{ role: 'system', content: system }];
  for (const item of input.history.slice(-16)) {
    const content = item.text.slice(0, 1200);
    if (!content.trim()) continue;
    messages.push({ role: item.role === 'customer' ? 'user' : 'assistant', content });
  }
  return messages;
}

const CJK = /[㐀-鿿豈-﫿]/g;

/** What the model wrote, made safe to show: no markdown headings, no Chinese, no runaway length. */
export function cleanChatReply(text: string): string {
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(CJK, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 1500);
}
