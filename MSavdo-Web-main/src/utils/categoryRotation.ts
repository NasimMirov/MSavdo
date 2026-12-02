// Category suggestions in the product editor: the first click applies the best
// option, every next click for the same product data applies another similar one.

export type CategoryLike = { id: number; name: string; path?: string | null };
export type CategoryOption = { id: number; name: string; path: string; source: string };
export type CategoryRotation = { key: string; options: CategoryOption[]; position: number };

const pathOf = (category: CategoryLike) => String(category.path || category.name);
const parentPath = (path: string) => path.split(' / ').slice(0, -1).join(' / ');
const groupPath = (path: string) => path.split(' / ').slice(0, 2).join(' / ');

export function toCategoryOption(category: CategoryLike, source: string): CategoryOption {
  return { id: category.id, name: category.name, path: pathOf(category), source };
}

/** Keeps the first occurrence of each category, in priority order. */
export function mergeCategoryOptions(groups: CategoryOption[][], limit = 8): CategoryOption[] {
  const seen = new Set<number>();
  const merged: CategoryOption[] = [];
  for (const option of groups.flat()) {
    if (!Number.isSafeInteger(option.id) || seen.has(option.id)) continue;
    seen.add(option.id);
    merged.push(option);
    if (merged.length >= limit) break;
  }
  return merged;
}

// Rough Russian stemming: words of 4+ letters compared by their first 6 letters.
const stems = (text: string) => new Set(
  (text.toLowerCase().replace(/ё/g, 'е').match(/[\p{L}\d]{4,}/gu) || []).map((word) => word.slice(0, 6)),
);
const overlap = (a: Set<string>, b: Set<string>) => [...a].filter((stem) => b.has(stem)).length;

/**
 * Neighbours of the best category (same parent, then the same section), ordered
 * by how many words of the product text they share. Neighbours without shared
 * words are skipped (except a catch-all "Другое"), so unrelated categories never appear.
 */
export function similarCategoryOptions(best: CategoryOption, categories: CategoryLike[], limit = 4, productText = '', loose = false): CategoryOption[] {
  const parent = parentPath(best.path);
  const group = groupPath(best.path);
  const textStems = stems(productText);
  const others = categories.filter((category) => category.id !== best.id);
  const siblings = parent ? others.filter((category) => parentPath(pathOf(category)) === parent) : [];
  const sameGroup = others.filter((category) => groupPath(pathOf(category)) === group);
  // Only the leaf name: the shared section name would match every neighbour.
  const score = (category: CategoryLike) => overlap(textStems, stems(pathOf(category).split(' / ').pop() || ''));
  const byScore = (items: CategoryLike[]) => items
    .map((category, index) => ({ category, index, score: score(category) }))
    .sort((a, b) => b.score - a.score || a.index - b.index);
  // `loose` (used when there are too few options) also allows any sibling of a small,
  // specific group, e.g. women's shoes next to men's shoes, but not a long brand list.
  const smallSpecificGroup = parent.split(' / ').length >= 2 && siblings.length <= 12;
  // A catch-all sibling ("Другое", "Другая марка") is a safe alternative even without shared words.
  const catchAll = (category: CategoryLike) => /^(?:друг|прочее)/iu.test(pathOf(category).split(' / ').pop() || '');
  const related = [...byScore(siblings), ...byScore(sameGroup)]
    .filter((item) => item.score > 0 || (siblings.includes(item.category) && (catchAll(item.category) || (loose && smallSpecificGroup))))
    .map((item) => toCategoryOption(item.category, 'похожая категория'));
  return mergeCategoryOptions([related], limit);
}

export function categoryRotationKey(product: { id?: unknown; title: string; description?: string; specifications?: unknown }): string {
  return JSON.stringify([product.id ?? null, product.title.trim(), product.description || '', product.specifications || []]);
}

/** Next option after the current position, skipping the category already selected. */
export function nextCategoryOption(rotation: CategoryRotation, currentCategoryId: unknown): { option: CategoryOption; position: number } | null {
  const count = rotation.options.length;
  for (let step = 1; step <= count; step += 1) {
    const position = (rotation.position + step) % count;
    const option = rotation.options[position];
    if (option.id !== Number(currentCategoryId) || count === 1) return { option, position };
  }
  return null;
}
