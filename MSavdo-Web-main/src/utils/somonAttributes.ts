// Resolves official Somon XML attribute keys (<attrs>) for a product.
// Every required feature of the rubric must get a valid enum key, otherwise
// Somon rejects the ad and deactivates it when it disappears from the feed.
import { SOMON_ATTRIBUTES, type SomonFeature, type SomonFeatureOption } from '../data/somonAttributes.js';

export interface SomonAttributeInput {
  rubricId: string;
  title: string;
  description?: string;
  specifications?: Record<string, string>;
  variantSizes?: string[];
  variantColors?: string[];
  /** Admin/default sources: slug -> "const:<key>" or "spec:<specification name>". */
  configured?: Record<string, unknown>;
}

export type SomonAttributeSource = 'configured' | 'specification' | 'text' | 'size' | 'memory' | 'fallback_other' | 'guessed';

export interface SomonAttributeResolution {
  /** slug -> value written into <attrs> (enum key or plain text for free-form features). */
  values: Record<string, string>;
  sources: Record<string, SomonAttributeSource>;
  /** Required features that could not be resolved. */
  missing: string[];
}

const OTHER_OPTION = /^(?:друг(?:ое|ая|ой|ие)|проч(?:ее|ие|ая)|иное|другая марка|другие марки)(?![\p{L}])/iu;
const NEW_CONDITION = /^нов/iu;

// Product words that do not literally appear in the Somon option labels.
const OPTION_SYNONYMS: Array<{ option: RegExp; text: RegExp }> = [
  { option: /кеды|кроссовк/iu, text: /кроссовк|кросовк|кеды|кед(?!\p{L})|сникер|sneaker|бегов|спортивн\S*\s+(?:обув|туфл)|max\s?\d{2,3}|air\s?max|кроссы/iu },
  { option: /^туфли/iu, text: /туфл|лофер|оксфорд|дерби|броги|мокасин|деловы\S*\s+обув|кожан\S*\s+обув|парусинов\S*\s+обув|тканев\S*\s+обув/iu },
  { option: /ботинки/iu, text: /ботин|полуботин|берц|челси|рабочи\S*\s+обув|зимн\S*\s+(?:обув|кроссов|туфл)|хлопков\S*\s+(?:обув|туфл|ботин|кроссов)/iu },
  { option: /сапоги/iu, text: /сапог|полусапож|ботфорт|угги/iu },
  { option: /^мокасины/iu, text: /мокасин|топсайдер|слипон/iu },
  { option: /шлепанцы/iu, text: /шлепан|шлёпан|сланц|вьетнам/iu },
  { option: /тапочки/iu, text: /тапоч|тапк/iu },
  { option: /сандалии/iu, text: /сандал/iu },
  { option: /босоножки/iu, text: /босонож/iu },
  { option: /диагностическ/iu, text: /диагност|сканер|obd|тестер|elm\s?327|launch|x431|vas\s?\d|odis|детектор\s+неисправ|симулятор\s+сигнал|прибор\s+для\s+провер/iu },
  { option: /пуско-?зарядн/iu, text: /пуско|пусков\S*\s+устройств|jump\s?starter|бустер/iu },
  { option: /авто-?зарядки|кабеля/iu, text: /зарядн\S*\s+(?:устройств|кабел|станци|пистолет)|зарядк|кабел|разъ[её]м|переходник|адаптер|инвертор|преобразовател|type\s?2|gb\/?t|wallbox|evse/iu },
  { option: /насосы|компрессор/iu, text: /компрессор|насос|подкачк/iu },
  { option: /аксессуары интерьера/iu, text: /коврик|подлокотник|органайзер|чехл|салон|держател|ящик\s+для\s+хранен|подушк/iu },
  { option: /аксессуары экстерьера/iu, text: /брызговик|дефлектор|спойлер|рейлинг|молдинг|наклейк/iu },
  { option: /наборы инструментов/iu, text: /набор\S*\s+инструмент|ключ\S*\s+набор|головк/iu },
  { option: /^электрика$/iu, text: /электрик|проводк|реле|предохранител|датчик|разъ[её]м|зарядн|кабел|адаптер|инвертор|генератор|стартер/iu },
  { option: /^аккумуляторы$/iu, text: /аккумулятор|акб(?!\p{L})|батаре/iu },
  { option: /автосвет|фары/iu, text: /фар[аыу]|автосвет|лампа|светодиод|led/iu },
  { option: /^беспроводн/iu, text: /беспровод|wireless|bluetooth|wi-?fi/iu },
  { option: /^проводн/iu, text: /проводн|usb|кабел/iu },
];

const LETTER_SIZE_TO_NUMBER: Record<string, string> = {
  XXS: '40', XS: '42', S: '44', M: '46', L: '48', XL: '50', XXL: '52', '2XL': '52', XXXL: '54', '3XL': '54', '4XL': '56', '5XL': '58', '6XL': '60',
};

function normalize(value: string): string {
  return String(value || '')
    .toLocaleLowerCase('ru')
    .replace(/ё/g, 'е')
    .replace(/[″"”]/g, ' дюйм ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Russian-friendly stem match: "Ботинки" matches "ботинок", "Туфли" matches "туфлями". */
function labelAlternatives(label: string): string[] {
  return normalize(label)
    .split(/\s*(?:,|\\|\/|;|(?<!\p{L})или(?!\p{L}))\s*/u)
    .map((part) => part.replace(/\(.*?\)/g, '').trim())
    .filter((part) => part.length >= 2);
}

function stemPattern(phrase: string): RegExp | null {
  const words = phrase.split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const parts = words.map((word) => {
    if (/^[\p{L}]+$/u.test(word) && word.length >= 5) {
      const stem = word.slice(0, Math.max(4, word.length - 2));
      return `${escapeRegExp(stem)}[\\p{L}]*`;
    }
    return escapeRegExp(word);
  });
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${parts.join('[\\s-]+')}(?=$|[^\\p{L}\\p{N}])`, 'iu');
}

interface TextSources {
  title: string;
  specs: string;
  description: string;
}

function scoreOption(option: SomonFeatureOption, sources: TextSources): number {
  if (OTHER_OPTION.test(option.value)) return 0;
  let score = 0;
  for (const alternative of labelAlternatives(option.value)) {
    const pattern = stemPattern(alternative);
    if (!pattern) continue;
    if (pattern.test(sources.title)) score = Math.max(score, 6);
    else if (pattern.test(sources.specs)) score = Math.max(score, 4);
    else if (pattern.test(sources.description)) score = Math.max(score, 2);
  }
  for (const synonym of OPTION_SYNONYMS) {
    if (!synonym.option.test(option.value)) continue;
    if (synonym.text.test(sources.title)) score = Math.max(score, 5);
    else if (synonym.text.test(sources.specs)) score = Math.max(score, 3);
    else if (synonym.text.test(sources.description)) score = Math.max(score, 1);
  }
  return score;
}

function bestTextOption(feature: SomonFeature, sources: TextSources): SomonFeatureOption | null {
  let best: SomonFeatureOption | null = null;
  let bestScore = 0;
  for (const option of feature.options) {
    const score = scoreOption(option, sources);
    if (score > bestScore) {
      best = option;
      bestScore = score;
    }
  }
  return best;
}

function optionByLabel(feature: SomonFeature, value: string): SomonFeatureOption | null {
  const wanted = normalize(value);
  if (!wanted) return null;
  const exact = feature.options.find((option) => normalize(option.value) === wanted);
  if (exact) return exact;
  const byKey = feature.options.find((option) => option.key === value.trim());
  if (byKey) return byKey;
  return bestTextOption(feature, { title: wanted, specs: '', description: '' });
}

function findSpecification(specifications: Record<string, string>, requestedName: string): string {
  const wanted = normalize(requestedName).replace(/[\s_\-–—:]+/g, ' ');
  if (!wanted) return '';
  for (const [name, value] of Object.entries(specifications)) {
    const normalizedName = normalize(name).replace(/[\s_\-–—:]+/g, ' ');
    if (normalizedName === wanted || normalizedName.includes(wanted) || wanted.includes(normalizedName)) {
      if (String(value || '').trim()) return String(value).trim();
    }
  }
  return '';
}

function isSizeFeature(feature: SomonFeature): boolean {
  return /^razmer/i.test(feature.slug) || /^размер/iu.test(feature.name);
}

function parseSizeTokens(raw: string[]): string[] {
  const values: string[] = [];
  for (const entry of raw) {
    for (const token of String(entry || '').split(/[\s,;/|]+/)) {
      const cleaned = token.trim().toUpperCase().replace(/^EU|^RU/i, '');
      if (!cleaned) continue;
      if (LETTER_SIZE_TO_NUMBER[cleaned]) values.push(cleaned, LETTER_SIZE_TO_NUMBER[cleaned]);
      else if (/^\d{2}(?:[.,]5)?$/.test(cleaned)) values.push(cleaned.replace(',', '.'));
    }
  }
  return [...new Set(values)];
}

/** Sizes we actually sell (variants) first, then the supplier size specification. */
function sizeCandidateGroups(input: SomonAttributeInput, specifications: Record<string, string>): string[][] {
  const specSizes = Object.entries(specifications)
    .filter(([name]) => /размер|size|尺码|码数/iu.test(name))
    .map(([, value]) => value.split(/\s\/\s/)[0]);
  return [parseSizeTokens(input.variantSizes || []), parseSizeTokens(specSizes), sizeRangeCandidates(input)];
}

/** Size range written in the title or right after "размер" (never "15–35 дней" delivery text). */
function sizeRangeCandidates(input: SomonAttributeInput): string[] {
  const sources = [
    /(?:^|[^\d])(\d{2})\s*[-–—]\s*(\d{2})(?!\d)/u.exec(input.title),
    /размер\p{L}*\s*:?\s*(\d{2})\s*[-–—]\s*(\d{2})(?!\d)/iu.exec(input.description || ''),
  ];
  for (const range of sources) {
    if (!range) continue;
    const from = Number(range[1]);
    const to = Number(range[2]);
    if (from >= 16 && to <= 50 && to > from && to - from <= 15) {
      return Array.from({ length: to - from + 1 }, (_, index) => String(from + index));
    }
  }
  return [];
}

function resolveSize(feature: SomonFeature, candidates: string[]): SomonFeatureOption | null {
  if (!candidates.length) return null;
  const options = feature.options.filter((option) => !OTHER_OPTION.test(option.value));
  const matchedKeys = new Set(candidates
    .map((candidate) => options.find((option) => normalize(option.value) === normalize(candidate)
      || normalize(option.value).split(/[\s/,-]+/).includes(normalize(candidate))))
    .filter((option): option is SomonFeatureOption => Boolean(option))
    .map((option) => option.key));
  // Keep the official (ascending) option order and use the middle size:
  // it is the most representative single value of the available range.
  const matched = options.filter((option) => matchedKeys.has(option.key));
  return matched.length ? matched[Math.floor((matched.length - 1) / 2)] : null;
}

function resolveMemory(feature: SomonFeature, text: string): SomonFeatureOption | null {
  const amounts: number[] = [];
  for (const match of text.matchAll(/(\d+(?:[.,]\d+)?)\s*(gb|гб|tb|тб)(?!\p{L})/giu)) {
    const value = Number(match[1].replace(',', '.'));
    amounts.push(/t/i.test(match[2]) || /т/iu.test(match[2]) ? value * 1024 : value);
  }
  for (const match of text.matchAll(/\b(\d{1,2})\s*[+/]\s*(\d{2,4})\b/g)) {
    const storage = Number(match[2]);
    if ([16, 32, 64, 128, 256, 512, 1024].includes(storage)) amounts.push(storage);
  }
  if (!amounts.length) return null;
  const storage = Math.max(...amounts);
  return feature.options.find((option) => {
    const parsed = /(\d+(?:\.\d+)?)\s*(gb|tb)/i.exec(option.value);
    if (!parsed) return false;
    const size = Number(parsed[1]) * (parsed[2].toLowerCase() === 'tb' ? 1024 : 1);
    return Math.abs(size - storage) < 0.01;
  }) || null;
}

function resolveDiagonal(feature: SomonFeature, text: string): SomonFeatureOption | null {
  const match = /(\d{1,2}(?:[.,]\d)?)\s*(?:дюйм|inch|″|")/iu.exec(text);
  if (!match) return null;
  const inches = Number(match[1].replace(',', '.'));
  let best: SomonFeatureOption | null = null;
  for (const option of feature.options) {
    const label = option.value.replace(',', '.');
    const below = /до\s*(\d+(?:\.\d+)?)/iu.exec(label);
    const above = /от\s*(\d+(?:\.\d+)?)/iu.exec(label);
    const between = /(\d+(?:\.\d+)?)\D+?(\d+(?:\.\d+)?)/u.exec(label);
    if (below && inches < Number(below[1])) best = best || option;
    else if (above && inches >= Number(above[1])) best = option;
    else if (between && inches >= Number(between[1]) && inches <= Number(between[2]) + 0.5) best = option;
  }
  return best;
}

function resolveConfigured(feature: SomonFeature, source: unknown, specifications: Record<string, string>): string {
  if (typeof source !== 'string') return '';
  if (source.startsWith('const:')) {
    const value = source.slice('const:'.length).trim();
    if (!value) return '';
    if (!feature.options.length) return value;
    if (feature.options.some((option) => option.key === value)) return value;
    return optionByLabel(feature, value)?.key || '';
  }
  if (source.startsWith('spec:')) {
    const value = findSpecification(specifications, source.slice('spec:'.length).trim());
    if (!value) return '';
    if (!feature.options.length) return value;
    return optionByLabel(feature, value)?.key || '';
  }
  return '';
}

export function getSomonRubricFeatures(rubricId: string): SomonFeature[] {
  return SOMON_ATTRIBUTES[String(rubricId)]?.features || [];
}

export function getSomonRequiredSlugs(rubricId: string): string[] {
  return getSomonRubricFeatures(rubricId).filter((feature) => feature.required).map((feature) => feature.slug);
}

export function resolveSomonAttributeValues(input: SomonAttributeInput): SomonAttributeResolution {
  const rubric = SOMON_ATTRIBUTES[String(input.rubricId)];
  const values: Record<string, string> = {};
  const sources: Record<string, SomonAttributeSource> = {};
  const missing: string[] = [];
  if (!rubric) return { values, sources, missing };

  const specifications = input.specifications || {};
  const configured = input.configured && typeof input.configured === 'object' ? input.configured : {};
  const specsText = normalize(Object.entries(specifications).map(([name, value]) => `${name} ${value}`).join(' . '));
  const textSources: TextSources = {
    title: normalize(input.title),
    specs: specsText,
    description: normalize(input.description || ''),
  };
  const fullText = `${textSources.title} . ${textSources.specs} . ${textSources.description}`;
  const sizeGroups = sizeCandidateGroups(input, specifications);

  for (const feature of rubric.features) {
    const configuredValue = resolveConfigured(feature, configured[feature.slug], specifications);
    if (configuredValue) {
      values[feature.slug] = configuredValue;
      sources[feature.slug] = 'configured';
      continue;
    }
    if (!feature.required) continue;

    if (!feature.options.length) {
      const specValue = findSpecification(specifications, feature.name);
      if (specValue) {
        values[feature.slug] = specValue.slice(0, 100);
        sources[feature.slug] = 'specification';
      } else {
        missing.push(feature.slug);
      }
      continue;
    }

    let option: SomonFeatureOption | null = null;
    let source: SomonAttributeSource = 'text';
    if (/^sostoyanie/i.test(feature.slug) || /^состояние/iu.test(feature.name)) {
      option = feature.options.find((item) => NEW_CONDITION.test(item.value)) || null;
    }
    if (isSizeFeature(feature)) {
      // A wrong size makes a misleading ad: use only explicit size facts and
      // never guess from free text such as "доставка 15–35 дней".
      for (const group of sizeGroups) {
        option = resolveSize(feature, group);
        if (option) break;
      }
      if (option) {
        values[feature.slug] = option.key;
        sources[feature.slug] = 'size';
      } else {
        missing.push(feature.slug);
      }
      continue;
    }
    if (!option && /pamyat|память/iu.test(`${feature.slug} ${feature.name}`)) {
      option = resolveMemory(feature, fullText);
      source = 'memory';
    }
    if (!option && /diagonal|диагональ/iu.test(`${feature.slug} ${feature.name}`)) {
      option = resolveDiagonal(feature, fullText);
      source = 'text';
    }
    if (!option) {
      const specValue = findSpecification(specifications, feature.name);
      if (specValue) {
        option = optionByLabel(feature, specValue);
        source = 'specification';
      }
    }
    if (!option) {
      option = bestTextOption(feature, textSources);
      source = 'text';
    }
    if (!option) {
      option = feature.options.find((item) => OTHER_OPTION.test(item.value)) || null;
      source = 'fallback_other';
    }
    if (option) {
      values[feature.slug] = option.key;
      sources[feature.slug] = source;
    } else {
      missing.push(feature.slug);
    }
  }
  return { values, sources, missing };
}
