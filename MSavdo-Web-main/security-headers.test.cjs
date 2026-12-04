const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vercel = require("./vercel.json");

const headerMap = (rule) => Object.fromEntries(rule.headers.map(({ key, value }) => [key, value]));

test("vercel.json and proxy.js send the same storefront security headers", async () => {
  const { securityHeaders, reportOnlyContentSecurityPolicy } = await import("./security-headers.js");
  const [all, storefront] = vercel.headers;
  assert.equal(all.source, "/(.*)");
  assert.deepEqual(headerMap(all), securityHeaders);
  assert.deepEqual(headerMap(storefront), { "Content-Security-Policy-Report-Only": reportOnlyContentSecurityPolicy });
  assert.match(securityHeaders["Content-Security-Policy"], /frame-ancestors 'none'/);
  assert.match(securityHeaders["Strict-Transport-Security"], /max-age=\d{8,}/);
});

test("the Report-Only policy covers the storefront and skips pages rendered by the API", () => {
  const source = new RegExp(`^${vercel.headers[1].source}$`);
  for (const pathname of ["/", "/terms", "/privacy", "/assets/index.js", "/sw.js"]) assert.ok(source.test(pathname), pathname);
  for (const pathname of ["/api/products", "/product/38/tovar", "/catalog/1", "/sitemap.xml", "/sitemap-products-1.xml"]) {
    assert.equal(source.test(pathname), false, pathname);
  }
});

test("every inline script in index.html is allowed by its sha256 hash", async () => {
  const { reportOnlyContentSecurityPolicy } = await import("./security-headers.js");
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]);
  assert.ok(scripts.length > 0);
  for (const script of scripts) {
    const hash = `'sha256-${crypto.createHash("sha256").update(script).digest("base64")}'`;
    assert.ok(reportOnlyContentSecurityPolicy.includes(hash), `index.html inline script needs ${hash} in security-headers.js and vercel.json`);
  }
});
