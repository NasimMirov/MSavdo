import type { Category } from '../types';

/** Lower-case, ё→е, Tajik letters folded to Russian ones, punctuation squeezed. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFKC')
    .toLocaleLowerCase('ru')
    .replace(/ё/g, 'е')
    .replace(/ӣ/g, 'и')
    .replace(/ӯ/g, 'у')
    .replace(/[ҳҷ]/g, (char) => (char === 'ҳ' ? 'х' : 'ч'))
    .replace(/қ/g, 'к')
    .replace(/ғ/g, 'г')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const EN_KEYS = "qwertyuiop[]asdfghjkl;'zxcvbnm,.`";
const RU_KEYS = 'йцукенгшщзхъфывапролджэячсмитьбюё';

/** Text typed with the wrong keyboard layout: "ntktajy" → "телефон", "сфыу" → "case". */
export function switchKeyboardLayout(value: string): string {
  const lower = value.toLocaleLowerCase('ru');
  const hasLatin = /[a-z]/.test(lower);
  const hasCyrillic = /[а-яё]/.test(lower);
  if (hasLatin === hasCyrillic) return value;
  const [from, to] = hasLatin ? [EN_KEYS, RU_KEYS] : [RU_KEYS, EN_KEYS];
  return Array.from(lower, (char) => {
    const index = from.indexOf(char);
    return index >= 0 ? to[index] : char;
  }).join('');
}

const TRANSLIT: Array<[string, string]> = [
  ['shch', 'щ'], ['sch', 'щ'], ['yo', 'ё'], ['zh', 'ж'], ['kh', 'х'], ['ts', 'ц'], ['ch', 'ч'], ['sh', 'ш'],
  ['yu', 'ю'], ['ya', 'я'], ['ye', 'е'], ['ph', 'ф'], ['a', 'а'], ['b', 'б'], ['c', 'к'], ['d', 'д'], ['e', 'е'],
  ['f', 'ф'], ['g', 'г'], ['h', 'х'], ['i', 'и'], ['j', 'дж'], ['k', 'к'], ['l', 'л'], ['m', 'м'], ['n', 'н'],
  ['o', 'о'], ['p', 'п'], ['q', 'к'], ['r', 'р'], ['s', 'с'], ['t', 'т'], ['u', 'у'], ['v', 'в'], ['w', 'в'],
  ['x', 'кс'], ['y', 'й'], ['z', 'з'],
];

/** Phonetic Latin → Cyrillic: "noutbuk" → "ноутбук", "chehol" → "чехол". */
export function transliterateToCyrillic(value: string): string {
  const lower = value.toLocaleLowerCase('ru');
  if (!/[a-z]/.test(lower)) return value;
  let result = '';
  for (let index = 0; index < lower.length;) {
    const pair = TRANSLIT.find(([latin]) => lower.startsWith(latin, index));
    if (pair) {
      result += pair[1];
      index += pair[0].length;
    } else {
      result += lower[index];
      index += 1;
    }
  }
  return result;
}

const RU_ENDINGS = /(?:иями|ями|ами|ого|его|ому|ему|ыми|ими|ых|их|ая|яя|ое|ее|ые|ие|ой|ей|ий|ый|ов|ев|ам|ям|ах|ях|ом|ем|ы|и|а|я|у|ю|е|о|ь)$/u;

/** Light Russian stemmer: "наушников" → "наушник", "чехлы" → "чехл". Short words stay intact. */
export function stemRussianWord(word: string): string {
  if (!/^[а-яё]+$/iu.test(word) || word.length < 5) return word;
  const stem = word.replace(RU_ENDINGS, '');
  return stem.length >= 4 ? stem : word;
}

/** Other spellings to try when a search finds nothing, most likely first. */
export function searchAlternatives(query: string): string[] {
  const trimmed = query.trim().replace(/\s+/g, ' ');
  if (!trimmed) return [];
  const candidates = [
    switchKeyboardLayout(trimmed),
    transliterateToCyrillic(trimmed),
    trimmed.split(' ').map(stemRussianWord).join(' '),
    normalizeSearchText(trimmed),
  ];
  const words = trimmed.split(' ');
  if (words.length > 1) {
    // Drop the shortest word: "чехол для iphone 15 pro max" usually still finds the item without it.
    const shortest = words.reduce((min, word) => (word.length < min.length ? word : min), words[0]);
    candidates.push(words.filter((word) => word !== shortest).join(' '));
  }
  const seen = new Set([trimmed.toLocaleLowerCase('ru')]);
  return candidates.filter((candidate) => {
    const key = candidate.trim().toLocaleLowerCase('ru');
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Short name of a category node ("Ноутбуки" instead of "Компьютеры и оргтехника / Ноутбуки"). */
export function categoryLabel(category: Pick<Category, 'name'> & { label?: string }): string {
  if (category.label?.trim()) return category.label.trim();
  const parts = category.name.split(' / ');
  return parts[parts.length - 1].trim() || category.name;
}

export interface CategoryMatch {
  category: Category;
  label: string;
  parentLabel: string | null;
}

/** Categories whose short name matches the query (also typed in the wrong layout or in Latin). */
export function matchCategories(tree: Category[], query: string, limit = 5): CategoryMatch[] {
  const variants = [query, switchKeyboardLayout(query), transliterateToCyrillic(query)]
    .map(normalizeSearchText)
    .filter((value, index, list) => value.length >= 2 && list.indexOf(value) === index);
  if (!variants.length) return [];
  const stems = variants.map((value) => value.split(' ').map(stemRussianWord));
  const scored: Array<CategoryMatch & { score: number }> = [];
  const visit = (nodes: Category[], parent: Category | null) => {
    for (const node of nodes) {
      const label = categoryLabel(node);
      const haystack = normalizeSearchText(label);
      let score = 0;
      for (let index = 0; index < variants.length; index += 1) {
        if (haystack.startsWith(variants[index])) score = Math.max(score, 3);
        else if (haystack.split(' ').some((word) => word.startsWith(variants[index]))) score = Math.max(score, 2);
        else if (stems[index].every((stem) => haystack.includes(stem))) score = Math.max(score, 1);
      }
      if (score > 0) {
        scored.push({
          category: node,
          label,
          parentLabel: parent ? categoryLabel(parent) : null,
          score: score * 1000 + Math.min(Number(node.product_count) || 0, 999),
        });
      }
      if (node.subcategories?.length) visit(node.subcategories, node);
    }
  };
  visit(tree, null);
  return scored
    .filter((match) => (Number(match.category.product_count) || 0) > 0 || !match.category.subcategories?.length)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ score: _score, ...match }) => match);
}

/** Splits text into plain and matched parts for highlighting the query in suggestions. */
export function highlightParts(text: string, query: string): Array<{ text: string; match: boolean }> {
  const terms = query.trim().split(/\s+/).filter((term) => term.length >= 2)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[её]/giu, '[её]'));
  if (!terms.length) return [{ text, match: false }];
  const pattern = new RegExp(`(${terms.join('|')})`, 'giu');
  // split() with one capturing group puts the matched pieces at odd indexes.
  return text.split(pattern)
    .map((part, index) => ({ text: part, match: index % 2 === 1 }))
    .filter((part) => part.text);
}

const RECENT_KEY = 'msavdo_recent_searches';

export function readRecentSearches(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string').slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function rememberSearch(query: string): string[] {
  const clean = query.trim().replace(/\s+/g, ' ').slice(0, 80);
  const current = readRecentSearches();
  if (clean.length < 2) return current;
  const next = [clean, ...current.filter((item) => item.toLocaleLowerCase('ru') !== clean.toLocaleLowerCase('ru'))].slice(0, 6);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* private mode */ }
  return next;
}

export function clearRecentSearches(): void {
  try { localStorage.removeItem(RECENT_KEY); } catch { /* private mode */ }
}
