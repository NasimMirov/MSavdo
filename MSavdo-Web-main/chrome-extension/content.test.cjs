const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

test("extracts product title and SKU images when page heading is the seller's factory", async () => {
  const title = "Portable solar camping light";
  const root = {
    result: { data: { Root: { fields: { dataJson: {
      skuModel: {
        skuProps: [{ prop: "Power", value: [
          { name: "Large with solar panel", imageUrl: "https://example.com/large.jpg" },
          { name: "Small", imageUrl: "https://example.com/small.jpg" },
        ] }],
        skuInfoMap: {
          "Large with solar panel&gt;White light": { specAttrs: "Large with solar panel&gt;White light", skuId: 123 },
          "Small&gt;White light": { specAttrs: "Small&gt;White light", skuId: 456 },
        },
      },
    } } } }, global: { globalData: { model: {
      offerDetail: { subject: title, featureAttributes: [
        { name: "Material", value: "Plastic" },
        { name: "品牌", value: "BrightCo" },
        { name: "厂家", value: "Bright Factory" },
        { name: "条形码", value: "4006381333931" },
        { name: "型号", value: "BC-42" },
      ] },
    } } } },
  };
  const script = { textContent: `window.context=(function(b,d){return d})(window.contextPath,${JSON.stringify(root)});` };
  const heading = { innerText: "深圳市宝安区西乡金太星照明电器厂" };
  let listener;
  const document = {
    title: `${title} - 阿里巴巴`,
    baseURI: "https://detail.1688.com/offer/123.html",
    body: {},
    querySelector(selector) { return selector === "h1" ? heading : null; },
    querySelectorAll(selector) { return selector === "script:not([src])" ? [script] : []; },
  };
  const window = {
    location: { href: document.baseURI },
    getComputedStyle: () => ({}),
  };
  const chrome = { runtime: { onMessage: { addListener(fn) { listener = fn; } }, storage: { local: { get: async () => ({}), set: async () => {} }, onChanged: { addListener() {} } } } };
  window.MSAVDO_SOMON_CATALOG = [];
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "local-ai.js"), "utf8"), { window, chrome, URL, Date });
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "content.js"), "utf8"), {
    document, window, chrome, URL, Element: class {}, performance: { getEntriesByType: () => [] },
  });
  let response;
  listener({ action: "gatherProductData" }, {}, (value) => { response = value; });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(response.success, true);
  assert.equal(response.payload.structured_data.title, title);
  assert.equal(response.payload.structured_data.specifications.length, 5);
  assert.equal(response.payload.structured_data.brand, "BrightCo");
  assert.equal(response.payload.structured_data.manufacturer, "Bright Factory");
  assert.equal(response.payload.structured_data.gtin, "4006381333931");
  assert.equal(response.payload.structured_data.mpn, "BC-42");
  assert.equal(response.payload.structured_data.specifications.some((item) => item.name === "品牌"), true);
  assert.equal(response.payload.structured_data.variants.length, 2);
  assert.equal(response.payload.structured_data.variants[0].color, "Large with solar panel");
  assert.equal(response.payload.structured_data.variants[0].image_url, "https://example.com/large.jpg");
  assert.equal(response.payload.structured_data.variants[1].image_url, "https://example.com/small.jpg");
  assert.equal(response.payload.structured_data.variants[1].sku_id, "456");
  assert.ok(response.payload.raw_text.startsWith(`НАЗВАНИЕ ТОВАРА: ${title}`));
  assert.equal(response.payload.raw_text.includes(heading.innerText), false);
});

test("local title ranking rejects a seller and keeps the original 1688 product subject", () => {
  const window = { MSAVDO_SOMON_CATALOG: [] };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "local-ai.js"), "utf8"), { window, URL, Date });
  const result = window.MsavdoLocalAI.chooseTitle([
    { value: "深圳市宝安区西乡金太星照明电器厂", source: "h1" },
    { value: "Электропневматический пистолет Geely Xingyue Xingrui, внешний сетевой адаптер", source: "structured_subject" },
  ]);
  assert.equal(result, "Электропневматический пистолет Geely Xingyue Xingrui, внешний сетевой адаптер");
});

test("local category ranking refuses a weak item instead of guessing", async () => {
  const window = {
    MSAVDO_SOMON_CATALOG: [
      { rubric_id: 3061, path: "Электроника и бытовая техника / Техника для дома и кухни / Плиты / печи" },
      { rubric_id: 1286, path: "Транспорт / Запчасти и принадлежности / Аксессуары для авто" },
    ],
  };
  const chrome = {
    runtime: {
      sendMessage(_message, callback) {
        const embeddings = _message.texts.length === 2
          ? [[1, 0], [1, 0]]
          : [[1, 0]];
        if (_message.action === "rerankLocalCategory") {
          callback({ success: true, response: JSON.stringify({ index: 0, confidence: 0.1, reason: "слабое совпадение" }) });
          return;
        }
        callback({ success: true, embeddings });
      },
      lastError: null,
    },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "local-ai.js"), "utf8"), { window, chrome, URL, Date, fetch: async () => ({ ok: false }) });
  const result = await window.MsavdoLocalAI.classifyWithEmbeddings({ title: "49 куб. см", description: "", specifications: [] });
  assert.equal(result.status, "ambiguous");
});

test("local category ranking overrides a contradictory kitchen source category", () => {
  const window = {
    MSAVDO_SOMON_CATALOG: [
      { rubric_id: 3061, path: "Электроника и бытовая техника / Техника для дома и кухни / Плиты / печи" },
      { rubric_id: 1286, path: "Транспорт / Запчасти и принадлежности / Аксессуары для авто" },
    ],
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "local-ai.js"), "utf8"), { window, URL, Date });
  const result = window.MsavdoLocalAI.classify({
    title: "Оригинальный электродвигатель SK8 мощностью 350 Вт, запчасти для электромобилей, двигатель для двухколесного транспортного средства",
    description: "Номер сертификата 3C",
    category_hint: "Электроника",
    specifications: [],
  });
  assert.equal(result.status, "classified");
  assert.equal(result.path, "Транспорт / Запчасти и принадлежности / Аксессуары для авто");
});
