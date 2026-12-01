const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

class Element {
  constructor() { this.value = ""; this.textContent = ""; this.listeners = {}; }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  click() { return this.listeners.click(); }
}

function setup({ failRead = false, importError = "", tabUrl = "https://detail.1688.com/offer/123.html", duplicate = false } = {}) {
  const elements = new Map();
  const get = (id) => {
    if (!elements.has(id)) elements.set(id, new Element());
    return elements.get(id);
  };
  let onReady;
  const requests = [];
  let reads = 0;
  let injections = 0;
  const source = {
    raw_title: "Solar camping light", raw_text: "Solar camping light",
    images: ["https://example.com/image.jpg"],
    structured_data: { title: "Solar camping light", variants: Array.from({ length: 600 }, (_, i) => ({ color: `型号${i}`, size: "Стандарт", sku_id: `sku-${i}` })) },
  };
  const chrome = {
    tabs: {
      query: async () => [{ id: 1, url: tabUrl }],
      sendMessage: async () => {
        reads++;
        if (failRead && reads === 1) throw new Error("not ready");
        return { success: true, payload: source };
      },
    },
    scripting: { executeScript: async () => { injections++; } },
    runtime: { sendMessage(message, callback) {
      requests.push(message);
      if (message.action === "getImportSetup") return callback({ success: true, paired: true });
      if (message.action === "checkLocalAi") return callback({ success: true, available: false, message: "Локальный ИИ: Ollama не запущен." });
      if (duplicate) return callback({ success: true, duplicate: true, message: "Этот товар уже импортирован (ID 9, статус: draft). Новый черновик не создан.", product: { id: 9, base_sku: "MS-9", title: "Solar camping light" } });
      callback(importError ? { success: false, error: importError } : { success: true, product: { id: 17, base_sku: "MS-17", title: "Solar camping light", variants_count: 600 } });
    } },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "popup.js"), "utf8"), {
    document: { addEventListener: (_name, callback) => { onReady = callback; }, getElementById: get },
    chrome,
  });
  onReady();
  return { get, requests, source, stats: () => ({ reads, injections }) };
}

test("reads and imports the current page, leaving server-side product analysis enabled", async () => {
  const { get, requests, stats } = setup({ failRead: true });
  await get("import").click();
  assert.deepEqual(stats(), { reads: 2, injections: 1 });
  const request = requests.find((item) => item.action === "importProduct");
  assert.equal(request.payload.use_gemini, undefined);
  assert.equal(request.payload.preserve_source_title, undefined);
  assert.equal(request.payload.structured_data.variants.length, 600);
  assert.equal(request.payload.structured_data.variants[599].sku_id, "sku-599");
  assert.match(get("status").textContent, /черновики/);
  assert.match(get("status").textContent, /msavdo\.shop/);
  assert.match(get("status").textContent, /MS-17/);
});

test("imports pasted code without reading the tab and reports server errors", async () => {
  const { get, requests, stats } = setup({ importError: "Ошибка сервера" });
  get("page-code").value = "window.context = {\"subject\":\"Фонарь\"}";
  await get("import").click();
  assert.equal(stats().reads, 0);
  const request = requests.find((item) => item.action === "importProduct");
  assert.equal(request.payload.raw_html_text, get("page-code").value);
  assert.equal(request.payload.original_link, "https://detail.1688.com/offer/123.html");
  assert.equal(request.payload.use_gemini, undefined);
  assert.equal(request.payload.structured_data, undefined);
  assert.match(get("status").textContent, /Ошибка сервера/);
  assert.equal(get("page-code").value, request.payload.raw_html_text);
  assert.equal(get("import").disabled, false);
});

test("shows the local AI status when the popup opens", async () => {
  const { get } = setup();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.match(get("local-ai").textContent, /Ollama/);
});

test("refuses to import from pages other than 1688", async () => {
  const { get, requests } = setup({ tabUrl: "https://item.taobao.com/item.htm?id=1" });
  await get("import").click();
  assert.equal(requests.some((item) => item.action === "importProduct"), false);
  assert.match(get("status").textContent, /1688/);
});

test("reports an already imported product instead of a new draft", async () => {
  const { get } = setup({ duplicate: true });
  await get("import").click();
  assert.match(get("status").textContent, /уже импортирован/);
  assert.match(get("status").textContent, /MS-9/);
  assert.doesNotMatch(get("status").textContent, /сохранён в черновики/);
});

test("rejects oversized code without sending an import", async () => {
  const { get, requests } = setup();
  get("page-code").value = "x".repeat(2000001);
  await get("import").click();
  assert.equal(requests.some((item) => item.action === "importProduct"), false);
  assert.match(get("status").textContent, /2 000 000/);
});
