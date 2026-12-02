// Manufacturer is filled automatically: the value from the source site, else a
// specification row, else a "Производитель: …" line in the description, else
// the brand. Unknown values stay empty, and schema.org markup then omits the field
// (it is optional for Google, so the product is still indexed).

type Spec = { name?: unknown; value?: unknown };

const MANUFACTURER_NAME_RE = /^(?:производитель|изготовитель|компания[- ]производитель|завод[- ]изготовитель|manufacturer|maker|producer|factory|厂家|生产厂家|生产商|制造商)$/iu;
const BRAND_NAME_RE = /^(?:бренд|brand|марка|торговая марка|trademark|品牌)$/iu;
const DESCRIPTION_RE = /(?:^|\n)[ \t]*(?:[•\-–—*][ \t]*)?(?:Производитель|Изготовитель|Manufacturer|Истеҳсолкунанда)[ \t]*[:：][ \t]*([^\n;]{2,150})/iu;
const DESCRIPTION_BRAND_RE = /(?:^|\n)[ \t]*(?:[•\-–—*][ \t]*)?(?:Бренд|Brand|Марка|Бренди)[ \t]*[:：][ \t]*([^\n;]{2,100})/iu;
// Countries, placeholders and "no brand" are not a manufacturer.
const NOT_A_NAME_RE = /^(?:китай|кнр|china|prc|中国|made in china|сделано в китае|нет|no|none|n\/a|-|другое|другой|other|others|oem|odm|generic|без бренда|no brand|unbranded|неизвестно|unknown|无|其他|无品牌|автономия|автономный|собственный бренд|собственная марка|свой бренд|частная марка|own brand|self-owned|private label|нейтральный|нейтральная упаковка|neutral|без логотипа|no logo|自主|自主品牌|中性)$/iu;
const CJK_RE = /[㐀-鿿豈-﫿]/u;

export function cleanManufacturerName(value: unknown, limit = 150): string {
  if (typeof value !== 'string') return '';
  // Imported 1688 rows are sometimes glued together: "Brand / Next spec / value".
  const cleaned = value.split(/\s+\/\s+|\n/)[0].replace(/\s+/g, ' ').replace(/[.,;:]+$/, '').trim();
  if (cleaned.length > 80 || /[?!]/.test(cleaned)) return '';
  if (cleaned.length < 2 || NOT_A_NAME_RE.test(cleaned) || CJK_RE.test(cleaned) || !/\p{L}/u.test(cleaned)) return '';
  return cleaned.slice(0, limit);
}

function specValue(specifications: unknown, nameRe: RegExp): string {
  if (!Array.isArray(specifications)) return '';
  for (const spec of specifications as Spec[]) {
    if (spec && typeof spec.name === 'string' && nameRe.test(spec.name.trim())) {
      const value = cleanManufacturerName(spec.value);
      if (value) return value;
    }
  }
  return '';
}

export function resolveManufacturer(product: {
  manufacturer?: unknown;
  brand?: unknown;
  specifications?: unknown;
  description?: unknown;
}): string {
  const description = typeof product.description === 'string' ? product.description : '';
  return cleanManufacturerName(product.manufacturer)
    || specValue(product.specifications, MANUFACTURER_NAME_RE)
    || cleanManufacturerName(DESCRIPTION_RE.exec(description)?.[1])
    || cleanManufacturerName(product.brand)
    || specValue(product.specifications, BRAND_NAME_RE)
    || cleanManufacturerName(DESCRIPTION_BRAND_RE.exec(description)?.[1]);
}
