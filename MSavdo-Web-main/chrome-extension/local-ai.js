/* Local M.Savdo classifier. Runs in the extension process and keeps corrections in chrome.storage.local. */
(function () {
  "use strict";

  const STOP = new Set("и в во на для из с со по под до от the and for with of товар товары категория новый новая новое новые комплект набор шт шт.".split(" "));
  const ALIASES = {
    зарядка: ["зарядное", "питание", "адаптер"], charger: ["power", "adapter"],
    кабель: ["провод", "шнур", "cable"], автомобиль: ["авто", "машина", "автомобильный", "car", "vehicle", "汽车"],
    авто: ["автомобиль", "машина", "car", "vehicle", "汽车"], электромобиль: ["ev", "электромобиль", "新能源", "电动车"],
    электродвигатель: ["двигатель", "мотор", "электромобиль", "电机", "电动车"],
    двигатель: ["мотор", "электродвигатель", "транспорт", "двухколесный"],
    мотор: ["двигатель", "электродвигатель", "автомобиль", "电机"],
    обувь: ["кроссовки", "ботинки", "туфли", "shoes", "鞋"], телефон: ["смартфон", "mobile", "телефон", "手机"],
    светильник: ["лампа", "фонарь", "освещение", "灯", "照明"], одежда: ["футболка", "куртка", "платье", "clothing", "服装"],
  };
  const SELLER_RE = /(?:有限公司|有限责任公司|集团公司|商行|经营部|旗舰店|专营店|专卖店|官方店|企业店|工厂店|厂直销|厂$|店铺|店$|欢迎光临|店铺首页|企业介绍|产品中心|招商|(?:^|\W)(?:ооо|ип|ао|оао|зао)(?:\W|$)|(?:^|\W)(?:co\.?\s*ltd|ltd\.?|limited|company|trading\s+co\.?)(?:\W|$))/iu;
  const META_RE = /^(?:首页|店铺首页|商品详情|产品详情|产品中心|供应商|厂家|品牌|分类|category|home|shop|store|seller|supplier)$/iu;

  function fold(value) {
    return String(value || "").normalize("NFKC").toLocaleLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\p{N}㐀-鿿]+/gu, " ").trim();
  }
  function tokens(value) {
    const result = new Set();
    for (const token of fold(value).split(/\s+/).filter(Boolean)) {
      if (token.length < 2 || STOP.has(token) || /^\d+$/.test(token)) continue;
      result.add(token);
      for (const alias of ALIASES[token] || []) result.add(alias);
    }
    return result;
  }
  function isSellerName(value) {
    const text = fold(value);
    if (!text || text.length < 3 || text.length > 250 || META_RE.test(text)) return true;
    return SELLER_RE.test(text);
  }
  function cleanTitle(value) {
    return String(value || "").replace(/&(?:quot|#34);/gi, '"').replace(/&(?:amp);/gi, "&")
      .replace(/\s*(?:[-|—–_])\s*[^|]*?(?:有限公司|责任公司|集团公司|商行|经营部|旗舰店|专营店|专卖店|官方店|1688|阿里巴巴|淘宝|alibaba).*$/iu, "")
      .replace(/\s+/g, " ").trim().slice(0, 250);
  }
  function titleScore(value, source, index) {
    const text = cleanTitle(value);
    if (!text || isSellerName(text)) return -1000;
    const t = tokens(text);
    let score = 0;
    if (source === "structured_subject") score += 45;
    if (source === "structured_title") score += 34;
    if (source === "og_title") score += 24;
    if (source === "h1") score += 20;
    if (source === "document_title") score += 8;
    if (/[\p{L}]/u.test(text)) score += 8;
    if (/[㐀-鿿]/u.test(text)) score += 4;
    if (t.size >= 2) score += Math.min(t.size, 8);
    if (/\b(?:首页|店铺|欢迎|供应商|厂家|分类|category|shop|store|seller)\b/iu.test(text)) score -= 30;
    return score - index * 0.1;
  }
  function chooseTitle(candidates) {
    const rows = (Array.isArray(candidates) ? candidates : []).map((item, index) => ({
      value: cleanTitle(item.value), source: item.source || "unknown", index,
    })).filter((row) => row.value);
    rows.sort((a, b) => titleScore(b.value, b.source, b.index) - titleScore(a.value, a.source, a.index));
    return rows[0] && titleScore(rows[0].value, rows[0].source, rows[0].index) > 0 ? rows[0].value : "";
  }
  let corrections = [];
  let embeddingCatalogPromise = null;
  const EMBEDDING_URL = "http://127.0.0.1:11434/api/embed";
  const EMBEDDING_MODEL = "nomic-embed-text";

  function correctionKey(input) {
    return fold([input?.title, ...(input?.specifications || []).map((item) => `${item.name}:${item.value}`)].join(" ")).slice(0, 600);
  }
  function setCorrections(value) {
    corrections = Array.isArray(value) ? value.slice(0, 2000) : [];
  }
  function rememberCorrection(input, category) {
    if (!category || !category.path || !Number.isSafeInteger(Number(category.rubric_id))) return false;
    const key = correctionKey(input);
    if (!key) return false;
    corrections = [{ key, path: category.path, rubric_id: Number(category.rubric_id), updated_at: Date.now() }, ...corrections.filter((item) => item?.key !== key)].slice(0, 2000);
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      void chrome.storage.local.set({ msavdoCategoryCorrections: corrections });
    }
    return true;
  }
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    void chrome.storage.local.get("msavdoCategoryCorrections").then((data) => setCorrections(data?.msavdoCategoryCorrections));
    chrome.storage.onChanged?.addListener((changes, area) => {
      if (area === "local" && changes.msavdoCategoryCorrections) setCorrections(changes.msavdoCategoryCorrections.newValue);
    });
  }
  function cosine(a, b) {
    let dot = 0, left = 0, right = 0;
    for (let index = 0; index < Math.min(a.length, b.length); index += 1) {
      dot += a[index] * b[index];
      left += a[index] * a[index];
      right += b[index] * b[index];
    }
    return left && right ? dot / Math.sqrt(left * right) : 0;
  }

  async function embed(texts) {
    if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) throw new Error("Локальный AI service worker недоступен");
    const result = await new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ action: "embedLocalText", texts }, (response) => {
        if (chrome.runtime.lastError) return reject(new Error(chrome.runtime.lastError.message));
        if (!response?.success) return reject(new Error(response?.error || "Ollama недоступен"));
        resolve(response);
      });
    });
    if (!Array.isArray(result.embeddings) || result.embeddings.length !== texts.length) throw new Error("Ollama вернул неполные embeddings");
    return result.embeddings;
  }

  async function rerankWithLocalModel(prompt) {
    if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) throw new Error("Локальный AI service worker недоступен");
    const result = await new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ action: "rerankLocalCategory", prompt }, (response) => {
        if (chrome.runtime.lastError) return reject(new Error(chrome.runtime.lastError.message));
        if (!response?.success) return reject(new Error(response?.error || "Локальный reranker недоступен"));
        resolve(response);
      });
    });
    return JSON.parse(result.response);
  }

  async function classifyWithEmbeddings(input) {
    const categories = Array.isArray(window.MSAVDO_SOMON_CATALOG) ? window.MSAVDO_SOMON_CATALOG : [];
    if (!categories.length) return null;
    if (!embeddingCatalogPromise) {
      embeddingCatalogPromise = (async () => {
        const cacheKey = `msavdoSomonEmbeddings:v2:${categories.length}:${categories[0]?.path || ""}:${categories.at(-1)?.path || ""}`;
        if (typeof chrome !== "undefined" && chrome.storage?.local) {
          const cached = await chrome.storage.local.get(cacheKey);
          if (Array.isArray(cached?.[cacheKey]) && cached[cacheKey].length === categories.length) return cached[cacheKey];
        }
        const result = await embed(categories.map((row) => `search_document: ${row.path}`));
        if (typeof chrome !== "undefined" && chrome.storage?.local) {
          try { await chrome.storage.local.set({ [cacheKey]: result }); } catch { /* cache is optional */ }
        }
        return result;
      })().catch(() => {
        // Do not remember a failure for the whole page lifetime: Ollama may be started later.
        embeddingCatalogPromise = null;
        return null;
      });
    }
    const catalogEmbeddings = await embeddingCatalogPromise;
    if (!catalogEmbeddings) return null;
    const text = [input?.title, input?.description, input?.category_hint, ...(input?.specifications || []).map((item) => `${item.name} ${item.value}`)].filter(Boolean).join(" ");
    if (!text.trim()) return null;
    const [productEmbedding] = await embed([`search_query: ${text.slice(0, 1800)}`]);
    const ranked = categories.map((row, index) => ({ row, score: cosine(productEmbedding, catalogEmbeddings[index]) }))
      .sort((a, b) => b.score - a.score);
    const best = ranked[0], second = ranked[1];
    if (!best) return null;
    const candidates = ranked.slice(0, 12).map((item, index) => ({ index, path: item.row.path, rubric_id: item.row.rubric_id, score: Number(item.score.toFixed(4)) }));
    const prompt = `Ты классификатор официальных категорий Somon. Твоя задача — определить ПРЕДМЕТ товара, а не повторить категорию источника. Сначала мысленно назови предмет товара одним существительным. Затем выбери только один подходящий листовой путь из кандидатов. Если предмет не совпадает с кандидатом или есть сомнение, верни index null и confidence 0. Не выбирай по словам «электроника», «товар», «набор», по бренду или по категории источника. Инструменты, велосипеды, транспортные детали, золото и кухонные плиты — разные классы. Ответь строго одним JSON без markdown: {"index": число или null, "confidence": число от 0 до 1, "reason": "коротко"}.\nТОВАР И ФАКТЫ:\n${text.slice(0, 3000)}\nКАНДИДАТЫ (выбирай только по индексу):\n${candidates.map((item) => `${item.index}: ${item.path}`).join("\n")}`;
    try {
      const decision = await rerankWithLocalModel(prompt);
      const chosenIndex = Number.isInteger(Number(decision?.index)) ? Number(decision.index) : -1;
      const chosen = candidates.find((item) => item.index === chosenIndex);
      const confidence = Number(decision?.confidence);
      if (chosen && Number.isFinite(confidence) && confidence >= 0.82) {
        return { status: "classified", confidence: Number(Math.min(confidence, 0.99).toFixed(4)), path: chosen.path, rubric_id: chosen.rubric_id, reason: "local_embedding_reranker", candidates };
      }
      return { status: "ambiguous", confidence: Number((Number.isFinite(confidence) ? confidence : 0).toFixed(4)), reason: "local_reranker_uncertain", candidates };
    } catch {
      return { status: "ambiguous", confidence: 0, reason: "local_reranker_unavailable", candidates };
    }
  }

  function classify(input) {
    const remembered = corrections.find((item) => item && item.key && correctionKey(input).includes(item.key));
    if (remembered && Number.isSafeInteger(Number(remembered.rubric_id)) && remembered.path) {
      return { status: "classified", confidence: 0.995, path: remembered.path, rubric_id: Number(remembered.rubric_id), reason: "local_correction_memory", candidates: [] };
    }
    const categories = Array.isArray(window.MSAVDO_SOMON_CATALOG) ? window.MSAVDO_SOMON_CATALOG : [];
    const title = String(input?.title || "");
    const specs = Array.isArray(input?.specifications) ? input.specifications : [];
    const text = [title, input?.description, input?.category_hint, ...specs.map((x) => `${x.name} ${x.value}`)].join(" ");
    const all = tokens(text), titleTokens = tokens(title), hintTokens = tokens(input?.category_hint);
    const vehicle = /geely|xingyue|xingrui|авто|автомобил|машин|электромобил|электродвигател|двигател|мотор|двухколесн|запчаст.{0,24}(авто|автомобил|электромобил)|vehicle|car|汽车|新能源|充电枪|车载|电机|电动车/iu.test(text);
    const scores = categories.map((row) => {
      const pathTokens = tokens(row.path), leafTokens = tokens(String(row.path).split(" / ").pop());
      let score = 0;
      for (const token of titleTokens) if (pathTokens.has(token)) score += 8;
      for (const token of hintTokens) if (pathTokens.has(token)) score += 3;
      for (const token of all) if (pathTokens.has(token)) score += 0.7;
      if (leafTokens.size && [...leafTokens].every((token) => titleTokens.has(token))) score += 7;
      if (vehicle && /транспорт|авто|автомоб|запчаст|汽车|车用|vehicle|car/iu.test(row.path)) score += 24;
      if (vehicle && /плиты|печи|кухн/iu.test(row.path)) score -= 18;
      return { row, score };
    }).sort((a, b) => b.score - a.score);
    const best = scores[0], second = scores[1];
    if (!best || best.score < 6) return { status: "unclassified", confidence: 0, candidates: scores.slice(0, 3).map((x) => x.row) };
    const margin = best.score - (second?.score || 0);
    const confidence = Math.min(0.99, Math.max(0, 0.45 + Math.min(best.score, 30) / 55 + Math.min(margin, 15) / 30));
    if (margin < 2 || confidence < 0.7) return { status: "ambiguous", confidence: Number(confidence.toFixed(4)), candidates: scores.slice(0, 3).map((x) => x.row) };
    return { status: "classified", confidence: Number(confidence.toFixed(4)), path: best.row.path, rubric_id: best.row.rubric_id, candidates: scores.slice(0, 3).map((x) => x.row) };
  }
  window.MsavdoLocalAI = { chooseTitle, classify, classifyWithEmbeddings, isSellerName, cleanTitle, setCorrections, rememberCorrection, correctionKey };
})();
