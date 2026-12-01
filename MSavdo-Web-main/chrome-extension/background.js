const DEFAULT_SERVER_URL = "https://api.msavdo.shop";
// Only 1688 is supported: Pinduoduo and Taobao have no usable web checkout for our buyers.
const MARKETPLACE_DOMAINS = [
  "1688.com"
];

function normalizeServerBase(rawUrl) {
  let url;
  try {
    url = new URL(String(rawUrl || "").trim());
  } catch {
    throw new Error("Укажите корректный URL сервера в настройках расширения.");
  }

  const isLoopback = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(url.hostname);
  if (
    (url.protocol !== "https:" && !(url.protocol === "http:" && isLoopback))
    || url.username
    || url.password
    || url.search
    || url.hash
  ) {
    throw new Error("Для удалённого сервера требуется HTTPS; HTTP разрешён только для localhost.");
  }

  return url.href.replace(/\/+$/, "");
}

async function getServerUrl() {
  return DEFAULT_SERVER_URL;
}

async function getImportKey() {
  await chrome.storage.local.setAccessLevel({ accessLevel: "TRUSTED_CONTEXTS" });
  const data = await chrome.storage.local.get("importKey");
  return data.importKey || "";
}

function isPopup(sender) {
  return sender.url === chrome.runtime.getURL("popup.html");
}

function getErrorMessage(value) {
  if (typeof value === "string") return value.trim();
  if (!value || typeof value !== "object") return "";
  for (const key of ["message", "error", "code"]) {
    if (typeof value[key] === "string" && value[key].trim()) return value[key].trim();
    if (value[key] && typeof value[key] === "object" && value[key] !== value) {
      const nested = getErrorMessage(value[key]);
      if (nested) return nested;
    }
  }
  return "";
}

async function pairImportKey(key) {
  if (!/^[a-f0-9]{64}$/.test(key)) throw new Error("Скопируйте ключ привязки из настроек админки.");
  const response = await fetchWithTimeout(`${await getServerUrl()}/api/extension/import-access`, {
    headers: { "X-Msavdo-Import-Key": key },
  });
  const data = await response.json();
  if (!response.ok || !data.success) throw new Error(getErrorMessage(data.error) || `Ошибка проверки ключа: HTTP ${response.status}`);
  await chrome.storage.local.setAccessLevel({ accessLevel: "TRUSTED_CONTEXTS" });
  await chrome.storage.local.set({ importKey: key });
  return { success: true };
}

async function importStatus(id) {
  const key = await getImportKey();
  if (!key) throw new Error("Расширение не привязано к админке.");
  const response = await fetchWithTimeout(`${await getServerUrl()}/api/extension/import-status/${id}`, {
    headers: { "X-Msavdo-Import-Key": key },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(getErrorMessage(data.error) || `HTTP ${response.status}`);
  return data;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      credentials: "omit",
      redirect: "error",
      signal: controller.signal
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

function isMarketplacePage(rawUrl) {
  if (!rawUrl) return false;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return false;
    if (MARKETPLACE_DOMAINS.some((domain) =>
      url.hostname === domain || url.hostname.endsWith(`.${domain}`)
    )) return true;

    const translatedSuffix = ".translate.goog";
    if (!url.hostname.endsWith(translatedSuffix)) return false;
    const translatedMarketplaceHost = url.hostname.slice(0, -translatedSuffix.length);
    return MARKETPLACE_DOMAINS.some((domain) => {
      const translatedDomain = domain.replace(/\./g, "-");
      return translatedMarketplaceHost === translatedDomain
        || translatedMarketplaceHost.endsWith(`-${translatedDomain}`);
    });
  } catch {
    return false;
  }
}

async function handleImportProduct(payload, sender) {
  const sourceUrl = sender.tab?.url || payload?.original_link;
  const fromExtensionPage = !sender.tab
    && typeof sender.url === "string"
    && sender.url.startsWith(chrome.runtime.getURL(""));
  if ((!sender.tab && !fromExtensionPage) || !isMarketplacePage(sourceUrl)) {
    return { success: false, error: "Импорт разрешён только со страниц товаров 1688.com." };
  }
  const rawText = typeof payload?.raw_text === "string"
    ? payload.raw_text
    : typeof payload?.raw_html_text === "string"
      ? payload.raw_html_text
      : null;
  if (!payload || typeof rawText !== "string") {
    return { success: false, error: "Страница не передала текст товара для импорта." };
  }
  if (rawText.length > (typeof payload.raw_html_text === "string" && rawText === payload.raw_html_text ? 2000000 : 200000)) {
    return { success: false, error: "Данные страницы слишком большие. Обновите страницу товара и повторите импорт." };
  }

  const images = (Array.isArray(payload.images) ? payload.images : [])
    .filter((url) => typeof url === "string" && url.length <= 2048)
    .slice(0, 50);
  const videoUrls = (Array.isArray(payload.video_urls) ? payload.video_urls : [])
    .filter((url) => typeof url === "string" && url.length <= 2048)
    .slice(0, 12);

  let structuredData = null;
  const sourceStructuredData = payload.structured_data;
  if (sourceStructuredData !== undefined && sourceStructuredData !== null) {
    if (typeof sourceStructuredData !== "object" || Array.isArray(sourceStructuredData)) {
      return { success: false, error: "Структурированные данные страницы имеют неверный формат." };
    }

    structuredData = {
      title: typeof sourceStructuredData.title === "string" ? sourceStructuredData.title.slice(0, 500) : "",
      category_hint: typeof sourceStructuredData.category_hint === "string"
        ? sourceStructuredData.category_hint.slice(0, 500)
        : "",
      category_path: typeof sourceStructuredData.category_path === "string"
        ? sourceStructuredData.category_path.slice(0, 500)
        : "",
      rubric_id: /^\d+$/.test(String(sourceStructuredData.rubric_id || "").trim())
        ? Number(sourceStructuredData.rubric_id)
        : null,
      local_category_path: typeof sourceStructuredData.local_category_path === "string"
        ? sourceStructuredData.local_category_path.slice(0, 500)
        : "",
      local_rubric_id: /^\d+$/.test(String(sourceStructuredData.local_rubric_id || "").trim())
        ? Number(sourceStructuredData.local_rubric_id)
        : null,
      local_category_confidence: Number.isFinite(Number(sourceStructuredData.local_category_confidence))
        ? Number(sourceStructuredData.local_category_confidence)
        : 0,
      local_category_reason: typeof sourceStructuredData.local_category_reason === "string"
        ? sourceStructuredData.local_category_reason.slice(0, 100)
        : "",
      local_category_candidates: (Array.isArray(sourceStructuredData.local_category_candidates)
        ? sourceStructuredData.local_category_candidates
        : [])
        .filter((item) => item && typeof item.path === "string")
        .slice(0, 3)
        .map((item) => ({
          path: item.path.slice(0, 500),
          rubric_id: Number.isSafeInteger(Number(item.rubric_id)) ? Number(item.rubric_id) : null,
          score: Number.isFinite(Number(item.score)) ? Number(item.score) : null,
        })),
      title_candidates: (Array.isArray(sourceStructuredData.title_candidates) ? sourceStructuredData.title_candidates : [])
        .filter((title) => typeof title === "string")
        .slice(0, 5)
        .map((title) => title.slice(0, 500)),
      brand: typeof sourceStructuredData.brand === "string" ? sourceStructuredData.brand.slice(0, 100) : "",
      manufacturer: typeof sourceStructuredData.manufacturer === "string" ? sourceStructuredData.manufacturer.slice(0, 150) : "",
      gtin: typeof sourceStructuredData.gtin === "string" ? sourceStructuredData.gtin.slice(0, 32) : "",
      mpn: typeof sourceStructuredData.mpn === "string" ? sourceStructuredData.mpn.slice(0, 100) : "",
      specifications: (Array.isArray(sourceStructuredData.specifications) ? sourceStructuredData.specifications : [])
        .filter((item) => item && typeof item.name === "string" && typeof item.value === "string")
        .slice(0, 100)
        .map((item) => ({ name: item.name.slice(0, 120), value: item.value.slice(0, 500) })),
      variants: (Array.isArray(sourceStructuredData.variants) ? sourceStructuredData.variants : [])
        .filter((item) => item && typeof item === "object")
        .map((item) => ({
          color: typeof item.color === "string" ? item.color.slice(0, 120) : "",
          size: typeof item.size === "string" ? item.size.slice(0, 120) : "",
          price_cny: Number.isFinite(Number(item.price_cny)) ? Number(item.price_cny) : 0,
          stock: Number.isFinite(Number(item.stock)) ? Number(item.stock) : 0,
          weight_kg: Number.isFinite(Number(item.weight_kg)) ? Number(item.weight_kg) : 0,
          image_url: typeof item.image_url === "string" ? item.image_url.slice(0, 2048) : "",
          sku_id: typeof item.sku_id === "string" ? item.sku_id.slice(0, 120) : "",
        })),
      images: (Array.isArray(sourceStructuredData.images) ? sourceStructuredData.images : [])
        .filter((url) => typeof url === "string" && url.length <= 2048)
        .slice(0, 32),
      video_urls: (Array.isArray(sourceStructuredData.video_urls) ? sourceStructuredData.video_urls : [])
        .filter((url) => typeof url === "string" && url.length <= 2048)
        .slice(0, 12),
      weight_kg: Number.isFinite(Number(sourceStructuredData.weight_kg))
        ? Number(sourceStructuredData.weight_kg)
        : 0,
    };
  }

  const visualSkuMap = (Array.isArray(payload.visual_sku_map) ? payload.visual_sku_map : [])
    .filter((item) => item && typeof item.raw_color === "string" && typeof item.image_url === "string" && item.image_url.length <= 2048)
    .slice(0, 12)
    .map((item) => ({ raw_color: item.raw_color.slice(0, 120), image_url: item.image_url }));
  const variantPrice = structuredData?.variants.find((variant) => variant.price_cny > 0)?.price_cny;
  const sourcePrice = typeof payload.price_cny === "number" || typeof payload.price_cny === "string"
    ? Number(payload.price_cny)
    : NaN;
  const priceCny = Number.isFinite(sourcePrice) && sourcePrice > 0
    ? sourcePrice
    : variantPrice;

  const endpoint = `${await getServerUrl()}/api/add-product`;
  try {
    const importKey = await getImportKey();
    if (!importKey) return { success: false, needsPairing: true, error: "Сначала привяжите расширение в настройках админки." };
    const response = await fetchWithTimeout(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "X-Msavdo-Import-Key": importKey
      },
      body: JSON.stringify({
        ...payload,
        raw_text: rawText,
        images,
        video_urls: Array.from(new Set([...videoUrls, ...(structuredData?.video_urls || [])])).slice(0, 12),
        visual_sku_map: visualSkuMap,
        price_cny: Number.isFinite(priceCny) ? priceCny : 0,
        structured_data: structuredData,
        automatic_ai: true,
      })
    }, 45000);

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new Error(`Сервер вернул ответ не в формате JSON (HTTP ${response.status}).`);
    }

    const data = await response.json();
    if (response.ok && data.status === "success" && data.duplicate === true && Number.isSafeInteger(data.product?.id)) {
      return {
        success: true,
        duplicate: true,
        product: data.product,
        automatic_ai: { status: "unavailable", message: "" },
        message: data.message || `Этот товар уже импортирован (ID ${data.product.id}).`
      };
    }
    if (!response.ok || data.status !== "success") {
      return {
        success: false,
        needsPairing: response.status === 401,
        error: `${getErrorMessage(data.message) || getErrorMessage(data.error) || `Ошибка сервера: HTTP ${response.status}`}${response.status >= 500 ? " Перед повтором проверьте черновики в админке, чтобы не создать дубликат." : ""}`
      };
    }
    if (!Number.isSafeInteger(data.product?.id) || data.product.id <= 0 ||
        typeof data.product.base_sku !== "string" || !data.product.base_sku.trim() ||
        data.product.status !== "draft") {
      return {
        success: false,
        error: "Сервер ответил, но не подтвердил создание черновика. Перед повтором проверьте админку msavdo.shop, чтобы не создать дубликат."
      };
    }
    let storageWarning = "";
    try {
      await chrome.storage.local.set({ lastImport: { id: data.product.id, base_sku: data.product.base_sku, title: data.product.title } });
    } catch (error) {
      storageWarning = `Не удалось сохранить статус в расширении: ${error.message}`;
    }
    return {
      success: true,
      serverUrl: endpoint,
      product: data.product,
      analysis_source: data.analysis_source,
      automatic_ai: data.automatic_ai || { status: "unavailable", message: "Черновик сохранён, но сервер не подтвердил автоматическую обработку ИИ. Проверьте обновление сервера и используйте кнопки ИИ в редакторе." },
      storageWarning,
      message: data.message || "Товар успешно импортирован"
    };
  } catch (error) {
    return {
      success: false,
      error: `Не удалось подтвердить импорт: ${error.message}. Перед повтором проверьте черновики в админке, чтобы не создать дубликат.`
    };
  }
}

const OLLAMA_BASE_URL = "http://127.0.0.1:11434";
const OLLAMA_EMBED_BATCH_SIZE = 64;

function ollamaHttpError(status, label) {
  if (status === 403) {
    return new Error(`${label}: Ollama отклонил запрос расширения (HTTP 403). Задайте переменную окружения OLLAMA_ORIGINS=chrome-extension://*,https://msavdo.shop,https://www.msavdo.shop и перезапустите Ollama.`);
  }
  if (status === 404) return new Error(`${label}: модель не найдена в Ollama (HTTP 404). Выполните ollama pull nomic-embed-text и ollama pull gemma4:e4b.`);
  return new Error(`${label}: Ollama HTTP ${status}`);
}

async function embedLocalText(texts) {
  if (!Array.isArray(texts) || texts.length === 0 || texts.length > 500) throw new Error("Некорректный запрос локального классификатора.");
  const embeddings = [];
  for (let offset = 0; offset < texts.length; offset += OLLAMA_EMBED_BATCH_SIZE) {
    const batch = texts.slice(offset, offset + OLLAMA_EMBED_BATCH_SIZE);
    const response = await fetch(`${OLLAMA_BASE_URL}/api/embed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: "nomic-embed-text", input: batch.map((text) => String(text).slice(0, 2000)), keep_alive: "30m" }),
      signal: AbortSignal.timeout(90000),
    });
    if (!response.ok) throw ollamaHttpError(response.status, "Embeddings");
    const data = await response.json();
    if (!Array.isArray(data.embeddings) || data.embeddings.length !== batch.length) throw new Error("Ollama вернул неполные embeddings.");
    embeddings.push(...data.embeddings);
  }
  return embeddings;
}

async function rerankLocalCategory(input) {
  if (!input || typeof input.prompt !== "string" || input.prompt.length > 30000) throw new Error("Некорректный запрос reranker.");
  const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gemma4:e4b",
      prompt: input.prompt,
      stream: false,
      think: false,
      format: "json",
      keep_alive: "30m",
      options: { temperature: 0, num_predict: 120 },
    }),
    signal: AbortSignal.timeout(120000),
  });
  if (!response.ok) throw ollamaHttpError(response.status, "Reranker");
  const data = await response.json();
  if (typeof data.response !== "string") throw new Error("Ollama reranker вернул пустой ответ.");
  return { response: data.response };
}

const LOCAL_AI_MODELS = ["nomic-embed-text", "gemma4:e4b"];

async function checkLocalAi() {
  let response;
  try {
    response = await fetch(`${OLLAMA_BASE_URL}/api/tags`, { signal: AbortSignal.timeout(2500) });
  } catch {
    return { success: true, available: false, message: "Локальный ИИ: Ollama не запущен — категорию подберёт сервер." };
  }
  if (!response.ok) return { success: true, available: false, message: `Локальный ИИ: ${ollamaHttpError(response.status, "Ollama").message}` };
  const data = await response.json().catch(() => null);
  const names = Array.isArray(data?.models) ? data.models.map((model) => String(model?.name || "")) : [];
  const missing = LOCAL_AI_MODELS.filter((model) => !names.some((name) => name === model || name === `${model}:latest`));
  if (missing.length) {
    return { success: true, available: false, message: `Локальный ИИ: нет моделей ${missing.join(", ")}. Выполните ${missing.map((model) => `ollama pull ${model}`).join(" и ")}.` };
  }
  return { success: true, available: true, message: "Локальный ИИ подключён (Ollama): категория подбирается на этом компьютере." };
}

async function handlePing(targetUrl) {
  const base = targetUrl ? normalizeServerBase(targetUrl) : await getServerUrl();
  try {
    const response = await fetchWithTimeout(`${base}/api/ping`, {
      method: "GET",
      headers: { "Accept": "application/json" }
    }, 4000);
    const contentType = response.headers.get("content-type") || "";
    if (response.ok && contentType.includes("application/json")) {
      return { success: true, url: base, data: await response.json() };
    }
    return { success: false, url: base, error: `Код ответа: ${response.status}` };
  } catch (error) {
    return { success: false, url: base, error: error.message };
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (["embedLocalText", "rerankLocalCategory"].includes(request.action)) {
    if (!sender.tab && !isPopup(sender)) {
      sendResponse({ success: false, error: "Локальный классификатор вызван из недоверенного контекста." });
      return false;
    }
    const operation = request.action === "embedLocalText"
      ? embedLocalText(request.texts).then((embeddings) => ({ success: true, embeddings }))
      : rerankLocalCategory(request).then((result) => ({ success: true, ...result }));
    operation.then(sendResponse).catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }
  if (request.action === "checkLocalAi") {
    if (!isPopup(sender)) {
      sendResponse({ success: false, error: "Действие доступно только в окне расширения." });
      return false;
    }
    checkLocalAi().then(sendResponse).catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }
  if (["pairImportKey", "getImportSetup", "getImportStatus"].includes(request.action)) {
    if (!isPopup(sender)) {
      sendResponse({ success: false, error: "Действие доступно только в окне расширения." });
      return;
    }
    const operation = request.action === "pairImportKey"
      ? pairImportKey(String(request.key || "").trim())
      : request.action === "getImportSetup"
        ? getImportKey().then(async (key) => ({ success: true, paired: Boolean(key), ...(await chrome.storage.local.get("lastImport")) }))
        : importStatus(request.id).then((status) => ({ success: true, ...status }));
    operation.then(sendResponse).catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }
  if (request.action === "importProduct") {
    handleImportProduct(request.payload, sender)
      .then(sendResponse)
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (request.action === "ping") {
    handlePing(request.url)
      .then(sendResponse)
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (request.action === "getServerUrl") {
    getServerUrl()
      .then((serverUrl) => sendResponse({ serverUrl }))
      .catch((error) => sendResponse({ error: error.message }));
    return true;
  }
});
