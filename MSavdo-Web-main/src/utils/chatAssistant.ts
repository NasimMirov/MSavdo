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
};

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

/** Products whose title or category share the most stems with the message, best first. */
export function rankChatProducts(items: ChatCatalogItem[], message: string, limit = 8): ChatCatalogItem[] {
  const terms = chatTerms(message);
  if (!terms.length) return [];
  const scored: Array<{ item: ChatCatalogItem; score: number }> = [];
  for (const item of items) {
    const title = normalizeChatText(item.title);
    const category = normalizeChatText(item.category);
    let score = 0;
    for (const term of terms) {
      if (title.includes(term)) score += 2;
      else if (category.includes(term)) score += 1;
    }
    if (score > 0) scored.push({ item, score: score + (item.inStock ? 0.5 : 0) });
  }
  return scored.sort((a, b) => b.score - a.score || a.item.id - b.item.id).slice(0, limit).map((entry) => entry.item);
}

/** Learned answers whose question is closest to the message (stem overlap), best first. */
export function rankChatKnowledge(items: ChatKnowledgeItem[], message: string, limit = 4): ChatKnowledgeItem[] {
  const terms = new Set(chatTerms(message));
  if (!terms.size) return [];
  const scored: Array<{ item: ChatKnowledgeItem; score: number }> = [];
  for (const item of items) {
    const questionTerms = new Set(chatTerms(item.question));
    if (!questionTerms.size) continue;
    let shared = 0;
    for (const term of questionTerms) if (terms.has(term)) shared += 1;
    if (!shared) continue;
    const score = shared / Math.sqrt(questionTerms.size * terms.size) + Math.min(item.uses || 0, 20) * 0.005;
    if (score >= 0.3) scored.push({ item, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((entry) => entry.item);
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
}): OllamaMessage[] {
  const productLines = input.products.map((item) => `- ${item.title.slice(0, 140)} — ${chatPriceLabel(item)}, ${item.inStock ? 'в наличии в Душанбе' : 'под заказ'} — ${input.siteUrl}/?product=${item.id}`).join('\n');
  const knowledgeLines = input.knowledge.map((item) => `Вопрос: ${item.question.slice(0, 300)}\nОтвет магазина: ${item.answer.slice(0, 600)}`).join('\n\n');
  const system = [
    'Ты — вежливый консультант интернет-магазина M.Savdo (Таджикистан, Душанбе). Отвечай коротко (1–4 предложения), по делу, тем языком, на котором пишет клиент (русский, таджикский или английский).',
    'Говори только о товарах из списка ниже и о фактах из ответов магазина. Не выдумывай цены, наличие, сроки, скидки и характеристики. Если нужного нет в данных — честно скажи и предложи связаться с менеджером в WhatsApp.',
    `Факты магазина: ${SHOP_FACTS.join(' ')} Остальные условия (оплата, возврат, точная дата) уточняет менеджер.`,
    'Чтобы заказать, клиент добавляет товар в корзину на сайте и оформляет заказ, или пишет менеджеру. Давай ссылку на подходящий товар из списка.',
    'Не проси и не принимай номера карт, пароли и коды. Не обещай того, чего нет в данных.',
    `Сайт: ${input.siteUrl}. WhatsApp менеджера: +${input.whatsapp}. В каталоге ${input.catalogSize} товаров.`,
    input.categories.length ? `Разделы каталога: ${input.categories.slice(0, 40).join(', ')}.` : '',
    productLines ? `Подходящие товары:\n${productLines}` : 'Подходящих товаров по этому вопросу не найдено — предложи уточнить запрос или открыть каталог.',
    knowledgeLines ? `Как магазин уже отвечал на похожие вопросы (используй эти факты):\n${knowledgeLines}` : '',
    input.instructions?.trim() ? `Указания владельца магазина:\n${input.instructions.trim().slice(0, 2000)}` : '',
  ].filter(Boolean).join('\n\n');
  const messages: OllamaMessage[] = [{ role: 'system', content: system }];
  for (const item of input.history.slice(-12)) {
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
