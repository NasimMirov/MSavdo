// Downloads the official Somon feature (attribute) definitions for every
// allowed rubric and stores them, including enum keys, in
// src/data/somonAttributes.ts. Run after `npm run generate:somon-categories`.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { SOMON_CATEGORIES } from '../src/data/somonCategories.ts';

const output = fileURLToPath(new URL('../src/data/somonAttributes.ts', import.meta.url));
const decode = (value) => value
  .replace(/&quot;/g, '"').replace(/&#34;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();

function parseFeatures(html) {
  const start = html.indexOf('id="features"');
  if (start < 0) return [];
  const section = html.slice(start);
  const blocks = section.split(/<strong>/).slice(1);
  const features = [];
  for (const block of blocks) {
    const header = /^([\s\S]*?)<\/strong>/.exec(block);
    if (!header) continue;
    const headerText = decode(header[1].replace(/<[^>]+>/g, ' '));
    const match = /^(.*?)\|\s*([A-Za-z][A-Za-z0-9_-]*)\s*(\(required\))?/.exec(headerText);
    if (!match) continue;
    const options = [...block.matchAll(/<div>\s*Key:\s*([^,<]+),\s*Value:\s*([\s\S]*?)<\/div>/g)]
      .map((option) => ({ key: decode(option[1]), value: decode(option[2]) }));
    features.push({ slug: match[2], name: decode(match[1]), required: Boolean(match[3]), options });
  }
  return features;
}

async function fetchRubric(rubricId) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(`https://somon.tj/business-xml-guide/?rubric_id=${rubricId}`, {
        headers: { 'user-agent': 'M.Savdo Somon XML guide sync' },
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return parseFeatures(await response.text());
    } catch (error) {
      if (attempt === 3) throw new Error(`rubric ${rubricId}: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
  return [];
}

const leaves = SOMON_CATEGORIES.filter((category) =>
  !SOMON_CATEGORIES.some((other) => other.path.startsWith(`${category.path} / `)));
const result = {};
let index = 0;
async function worker() {
  while (index < leaves.length) {
    const category = leaves[index++];
    const features = await fetchRubric(category.rubric_id);
    result[category.rubric_id] = { path: category.path, features };
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
const sorted = Object.fromEntries(Object.entries(result).sort(([a], [b]) => Number(a) - Number(b)));
const content = `// Generated from https://somon.tj/business-xml-guide/?rubric_id=<id>. Run npm run sync:somon-attributes to refresh.
export interface SomonFeatureOption { key: string; value: string; }
export interface SomonFeature { slug: string; name: string; required: boolean; options: SomonFeatureOption[]; }
export const SOMON_ATTRIBUTES: Record<string, { path: string; features: SomonFeature[] }> = ${JSON.stringify(sorted, null, 1)};
`;
await writeFile(output, content, 'utf8');
console.log(`Saved features for ${Object.keys(sorted).length} rubrics`);
