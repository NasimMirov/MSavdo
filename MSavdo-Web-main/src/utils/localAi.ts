// Local AI (Ollama on the administrator's own computer) for the product editor.
// The browser talks to Ollama directly, so no product data leaves the machine
// and no paid API key is needed. Ollama must allow the site origin:
// OLLAMA_ORIGINS=chrome-extension://*,https://msavdo.shop,https://www.msavdo.shop
export const LOCAL_AI_BASE_URL = 'http://127.0.0.1:11434';
export const LOCAL_AI_MODEL = 'gemma4:e4b';

type Fetcher = typeof fetch;
export type LocalAiSpecification = { name: string; value: string };
export type LocalAiProduct = { title: string; description?: string; specifications?: LocalAiSpecification[] };
export type LocalAiCategory = { path: string; rubric_id: number };
export type LocalAiCategoryResult = { path: string; rubric_id: number; confidence: number; item: string };

export class LocalAiError extends Error {}

const CJK_RE = /[㐀-鿿豈-﫿]/;
const STATUS_TTL_MS = 60_000;
let cachedStatus: { at: number; available: boolean; error: string } | null = null;

function siteOrigin(): string {
  return typeof window !== 'undefined' && window.location?.origin ? window.location.origin : 'https://msavdo.shop';
}

function originHelp(): string {
  return `Ollama отклонил запрос сайта (HTTP 403). Добавьте ${siteOrigin()} в переменную OLLAMA_ORIGINS `
    + '(например: chrome-extension://*,https://msavdo.shop,https://www.msavdo.shop) и перезапустите Ollama.';
}

/** Cheap reachability probe, cached for a minute so every button click does not wait for it. */
export async function checkLocalAi(fetcher: Fetcher = fetch, force = false): Promise<{ available: boolean; error: string }> {
  if (!force && cachedStatus && Date.now() - cachedStatus.at < STATUS_TTL_MS) return cachedStatus;
  let status: { available: boolean; error: string };
  try {
    const response = await fetcher(`${LOCAL_AI_BASE_URL}/api/tags`, { signal: AbortSignal.timeout(2500) });
    if (response.status === 403) status = { available: false, error: originHelp() };
    else if (!response.ok) status = { available: false, error: `Ollama ответил HTTP ${response.status}.` };
    else {
      const data = await response.json().catch(() => null);
      const models: string[] = Array.isArray(data?.models) ? data.models.map((model: any) => String(model?.name || '')) : [];
      status = models.includes(LOCAL_AI_MODEL)
        ? { available: true, error: '' }
        : { available: false, error: `В Ollama нет модели ${LOCAL_AI_MODEL}. Выполните: ollama pull ${LOCAL_AI_MODEL}` };
    }
  } catch {
    status = { available: false, error: 'Локальный ИИ (Ollama) не запущен на этом компьютере.' };
  }
  cachedStatus = { at: Date.now(), ...status };
  return status;
}

async function chat(fetcher: Fetcher, request: {
  system: string;
  user: string;
  schema?: Record<string, unknown>;
  numPredict: number;
  temperature?: number;
}): Promise<string> {
  let response: Response;
  try {
    response = await fetcher(`${LOCAL_AI_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: LOCAL_AI_MODEL,
        stream: false,
        // Thinking only adds latency for these short editing tasks.
        think: false,
        keep_alive: '30m',
        ...(request.schema ? { format: request.schema } : {}),
        // Do not set num_ctx: gemma4 in Ollama crashes (CUDA error) when the
        // context size is overridden; the model default is large enough.
        options: { temperature: request.temperature ?? 0.1, num_predict: request.numPredict },
        messages: [
          { role: 'system', content: request.system },
          { role: 'user', content: request.user },
        ],
      }),
      signal: AbortSignal.timeout(180_000),
    });
  } catch (error) {
    cachedStatus = null;
    const timedOut = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    throw new LocalAiError(timedOut ? 'Локальный ИИ не ответил за 3 минуты.' : 'Не удалось связаться с локальным ИИ (Ollama).');
  }
  if (response.status === 403) throw new LocalAiError(originHelp());
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new LocalAiError(`Локальный ИИ: ${String(body?.error || `HTTP ${response.status}`).slice(0, 200)}`);
  }
  const data = await response.json().catch(() => null);
  const content = data?.message?.content;
  if (typeof content !== 'string' || !content.trim()) throw new LocalAiError('Локальный ИИ вернул пустой ответ.');
  return content.trim();
}

function parseJson(text: string): any {
  try {
    return JSON.parse(text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
  } catch {
    throw new LocalAiError('Локальный ИИ вернул некорректный JSON.');
  }
}

function factsBlock(product: LocalAiProduct, descriptionLimit = 700): string {
  const specs = (product.specifications || [])
    .filter((item) => item && item.name && item.value && !/^Фото цвета/i.test(item.name))
    .slice(0, 20)
    .map((item) => `- ${item.name.slice(0, 80)}: ${item.value.slice(0, 160)}`)
    .join('\n');
  const description = extractEditableDescription(product.description || '').text.replace(/\s+/g, ' ').trim().slice(0, descriptionLimit);
  return [
    `Название: ${product.title.trim().slice(0, 400)}`,
    specs ? `Характеристики:\n${specs}` : '',
    description ? `Описание: ${description}` : '',
  ].filter(Boolean).join('\n');
}

export function cleanLocalTitle(raw: string): string {
  let title = String(raw || '')
    .replace(/^["'«“”\s]+|["'»“”\s]+$/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[.。!！]+$/u, '')
    .trim();
  if (title.length > 150) title = title.slice(0, 150).replace(/\s+\S*$/, '').trim();
  return title;
}

export async function suggestTitleLocally(product: LocalAiProduct, fetcher: Fetcher = fetch): Promise<string> {
  const content = await chat(fetcher, {
    system: 'Ты редактор карточек интернет-магазина M.Savdo в Таджикистане. Пишешь короткие точные названия товаров на русском языке.',
    user: [
      'Составь название товара для каталога.',
      'Правила:',
      '1. Русский язык, 25–100 символов. Китайский текст переведи, иероглифы не оставляй.',
      '2. Начни с типа предмета (что это), затем главные отличия: модель/серия, размер, мощность, ёмкость, количество в комплекте, материал, назначение.',
      '3. Бренд оставь, только если он явно указан в данных. Не выдумывай бренд, модель и характеристики.',
      '4. Удали названия продавцов и фабрик, 1688/Taobao, «оптом», «фабрика», «прямые продажи», «кросс-бордер», «новинка», «хит», «горячая продажа», годы, эмодзи, повторы и рекламу.',
      '5. Без кавычек и точки в конце.',
      '',
      factsBlock(product),
    ].join('\n'),
    schema: { type: 'object', properties: { title: { type: 'string' } }, required: ['title'] },
    numPredict: 120,
  });
  const title = cleanLocalTitle(parseJson(content)?.title);
  if (title.length < 3) throw new LocalAiError('Локальный ИИ вернул слишком короткое название.');
  if (CJK_RE.test(title)) throw new LocalAiError('Локальный ИИ оставил иероглифы в названии. Повторите запрос.');
  return title;
}

const TAJIK_LETTERS_RE = /[ҷқӯҳғӣҶҚӮҲҒӢ]/;
const TEMPLATE_PARAGRAPH_RE = /^(?:Нет в наличии|В наличии|Есть в наличии|Доставка|Заказывайте|Категория:|Характеристики:|Описание товара:\s*$|•)/;

/**
 * Generated M.Savdo descriptions are bilingual templates (delivery notice,
 * Tajik block, specifications, call to order). Only free-text Russian
 * paragraphs are editable, so templates and Tajik text are never rewritten.
 */
export function splitEditableParagraphs(description: string): { parts: string[]; editable: number[] } {
  const parts = String(description || '').split(/(\n\s*\n)/);
  const editable: number[] = [];
  parts.forEach((part, index) => {
    if (index % 2 === 1) return; // separator
    const text = part.trim().replace(/^Описание товара:\s*/, '');
    if (text.length < 15 || TAJIK_LETTERS_RE.test(text) || TEMPLATE_PARAGRAPH_RE.test(text)) return;
    editable.push(index);
  });
  return { parts, editable };
}

export function extractEditableDescription(description: string): { text: string } {
  const { parts, editable } = splitEditableParagraphs(description);
  return { text: editable.map((index) => parts[index].trim().replace(/^Описание товара:\s*/, '')).join('\n\n') };
}

export async function proofreadDescriptionLocally(description: string, fetcher: Fetcher = fetch): Promise<string> {
  const { parts, editable } = splitEditableParagraphs(description);
  if (!editable.length) throw new LocalAiError('В описании нет свободного русского текста под «Описание товара:» — шаблон, характеристики и таджикский блок ИИ не переписывает. Добавьте текст описания или нажмите «Описание RU + TJ (без ИИ)».');
  const blocks = editable.map((index) => {
    const raw = parts[index];
    const heading = /^\s*Описание товара:\s*/.exec(raw)?.[0] || '';
    return { index, heading, text: raw.slice(heading.length).trim() };
  });
  const original = blocks.map((block) => block.text).join('\n\n');
  if (original.length > 8000) throw new LocalAiError('Описание слишком длинное для локального ИИ (больше 8000 символов).');
  const content = await chat(fetcher, {
    system: 'Ты корректор русского текста в интернет-магазине. Исправляешь ошибки, но не меняешь смысл.',
    user: [
      'Исправь фрагменты описания товара. Каждый фрагмент начинается с метки вида [[1]]. Сохрани все метки и их порядок.',
      'Правила:',
      '- исправь орфографию, пунктуацию, согласование слов и корявый машинный перевод;',
      '- китайские иероглифы обязательно переведи на русский (например, 防滑 → противоскользящий), в ответе не должно остаться ни одного иероглифа;',
      '- английские фразы переведи на русский (модели, бренды и единицы измерения оставь как есть);',
      '- сохрани все факты, числа, размеры, строки и списки;',
      '- не добавляй новых фактов, рекламы, цен, доставки, заголовков и эмодзи;',
      '- удали повторы и рекламные обещания вроде «лучший», «№1», «гарантия качества».',
      'Верни только исправленные фрагменты с метками, без пояснений.',
      '',
      ...blocks.map((block, position) => `[[${position + 1}]]\n${block.text}`),
    ].join('\n'),
    numPredict: Math.min(4096, Math.ceil(original.length / 1.6) + 200),
    temperature: 0.1,
  });
  const cleaned = content.replace(/^```(?:text)?\s*/i, '').replace(/\s*```$/, '');
  const pieces = cleaned.split(/\[\[(\d+)\]\]/);
  const fixedTexts = new Map<number, string>();
  for (let index = 1; index < pieces.length; index += 2) fixedTexts.set(Number(pieces[index]), pieces[index + 1].trim());
  if (blocks.length === 1 && !fixedTexts.size && cleaned.trim()) fixedTexts.set(1, cleaned.trim());
  if (fixedTexts.size !== blocks.length || blocks.some((_, position) => !fixedTexts.get(position + 1))) {
    throw new LocalAiError('Локальный ИИ вернул текст в неверном формате. Повторите запрос.');
  }
  const result = [...parts];
  blocks.forEach((block, position) => {
    let fixed = fixedTexts.get(position + 1)!;
    if (CJK_RE.test(fixed) && !CJK_RE.test(block.text)) throw new LocalAiError('Локальный ИИ добавил иероглифы. Повторите запрос.');
    // Untranslated leftovers from 1688 must not reach the storefront.
    fixed = fixed.replace(new RegExp(`${CJK_RE.source}+`, 'gu'), ' ').replace(/[ \t]{2,}/g, ' ').replace(/ +([.,;:!?])/g, '$1').trim();
    if (TAJIK_LETTERS_RE.test(fixed)) throw new LocalAiError('Локальный ИИ смешал русский и таджикский текст. Исправление не применено.');
    const ratio = fixed.length / block.text.length;
    if (block.text.length > 80 && (ratio < 0.5 || ratio > 1.7)) {
      throw new LocalAiError('Локальный ИИ слишком сильно изменил объём текста. Исправление не применено.');
    }
    result[block.index] = `${block.heading}${fixed}`;
  });
  return result.join('');
}

function groupKey(categoryPath: string): string {
  return categoryPath.split(' / ').slice(0, 2).join(' / ');
}

/**
 * Two-step choice keeps every prompt short for a small local model:
 * 1) pick up to three of ~90 sections, 2) pick one leaf inside them.
 * `hints` are candidates from the server's rule-based classifier.
 */
export async function suggestCategoryLocally(
  product: LocalAiProduct,
  categories: LocalAiCategory[],
  hints: string[] = [],
  fetcher: Fetcher = fetch,
): Promise<LocalAiCategoryResult | null> {
  const leaves = categories.filter((category) => category.path && Number.isSafeInteger(category.rubric_id));
  if (!leaves.length) throw new LocalAiError('Список категорий ещё не загружен.');
  const groups = [...new Set(leaves.map((category) => groupKey(category.path)))];
  const facts = factsBlock(product, 500);
  const system = 'Ты классификатор товаров для доски объявлений Somon.tj. Определяешь, в какой категории покупатель будет искать товар.';

  const first = parseJson(await chat(fetcher, {
    system,
    user: [
      'ТОВАР:',
      facts,
      '',
      'Сначала коротко назови сам предмет (1–4 слова, по-русски). Учитывай, что это за вещь, а не слова из рекламы.',
      'Затем выбери до трёх наиболее подходящих разделов по номеру, самый вероятный первым.',
      'Запчасть или аксессуар относится к разделу запчастей/аксессуаров, а не к самому устройству.',
      '',
      'РАЗДЕЛЫ:',
      ...groups.map((group, index) => `${index}: ${group}`),
    ].join('\n'),
    schema: {
      type: 'object',
      properties: { item: { type: 'string' }, groups: { type: 'array', items: { type: 'integer' }, maxItems: 3 } },
      required: ['item', 'groups'],
    },
    numPredict: 80,
    temperature: 0,
  }));
  const item = String(first?.item || '').trim().slice(0, 80);
  const chosenGroups = new Set<string>((Array.isArray(first?.groups) ? first.groups : [])
    .map((index: unknown) => groups[Number(index)])
    .filter(Boolean));
  const hintSet = new Set(hints.filter((hint) => leaves.some((category) => category.path === hint)));
  const options = leaves.filter((category) => chosenGroups.has(groupKey(category.path)) || hintSet.has(category.path));
  if (!options.length) return null;

  const second = parseJson(await chat(fetcher, {
    system,
    user: [
      'ТОВАР:',
      facts,
      item ? `Предмет: ${item}` : '',
      '',
      'Выбери ровно одну категорию из списка по номеру — ту, где покупатель будет искать этот предмет.',
      'Запчасть, кабель, чехол или аксессуар — в категорию аксессуаров/запчастей. Категорию бренда телефона выбирай только для самого телефона.',
      'confidence — уверенность от 0 до 1. Если подходящей категории в списке нет, верни index -1.',
      '',
      'КАТЕГОРИИ:',
      ...options.map((category, index) => `${index}: ${category.path}`),
    ].filter(Boolean).join('\n'),
    schema: {
      type: 'object',
      properties: { index: { type: 'integer' }, confidence: { type: 'number' } },
      required: ['index', 'confidence'],
    },
    numPredict: 40,
    temperature: 0,
  }));
  const chosen = options[Number(second?.index)];
  const confidence = Number(second?.confidence);
  if (!chosen || !Number.isFinite(confidence)) return null;
  return { path: chosen.path, rubric_id: chosen.rubric_id, confidence: Math.max(0, Math.min(1, confidence)), item };
}
