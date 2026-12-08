import assert from "node:assert/strict";
import crypto from "node:crypto";
import { chromium } from "playwright";

const SHOPIZ_URL = process.env.SHOPIZ_URL || "http://127.0.0.1:5173";
const API_BASE = process.env.API_BASE || "http://127.0.0.1:8080";
const PARTNER_ID = 1001141;
const PARTNER_KEY = "shopee_mock_secret_key_2026";

function signPublic(path, ts) {
  return crypto
    .createHmac("sha256", PARTNER_KEY)
    .update(`${PARTNER_ID}${path}${ts}`)
    .digest("hex");
}

async function callSignedPublicApi() {
  const path = "/api/v2/public/get_shops_by_partner";
  const ts = Math.floor(Date.now() / 1000);
  const sign = signPublic(path, ts);
  const res = await fetch(
    `${API_BASE}${path}?partner_id=${PARTNER_ID}&timestamp=${ts}&sign=${sign}`
  );
  const json = await res.json();
  return { status: res.status, headers: res.headers, json };
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();
const pageErrors = [];
page.on("pageerror", (err) => pageErrors.push(err.message));
page.on("dialog", (d) => d.accept());

const sinkUrl = `${API_BASE}/api/v2/simulator/webhook/sink`;
const customTestUrl = `${API_BASE}/api/v2/simulator/webhook/sink?e2e=1`;

try {
  // Pre-seed partner webhook URL to a custom URL so we prove the UI loads it from DB
  const seedUrlRes = await fetch(`${API_BASE}/api/v2/public/set_webhook_url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ partner_id: PARTNER_ID, webhook_url: customTestUrl }),
  });
  assert.equal(seedUrlRes.status, 200);

  console.log("=== 1. E2E: Webhook Tab (Saved URL, Dynamic Shops, Dispatch, Response Body, KPI Sync) ===");
  await page.goto(`${SHOPIZ_URL}/test-control?tab=webhooks`, { waitUntil: "networkidle" });

  // 1a. Verify saved webhook URL is loaded from backend DB (not overwritten with default)
  const urlInput = page.locator("input[placeholder*='webhook']").first();
  await urlInput.waitFor({ state: "visible", timeout: 8000 });
  await page.waitForFunction(
    (expected) => {
      const el = document.querySelector("input[placeholder*='webhook']");
      return el && el.value === expected;
    },
    customTestUrl,
    { timeout: 8000 }
  );
  console.log("✓ Webhook URL input loaded persisted DB value:", customTestUrl);

  // 1b. Edit URL -> verify unsaved indicator -> click Lưu URL
  await urlInput.fill(sinkUrl);
  await page.locator("text=Chưa lưu thay đổi").waitFor({ state: "visible", timeout: 5000 });
  await page.locator("button", { hasText: "Lưu URL" }).click();
  await page.locator("text=Chưa lưu thay đổi").waitFor({ state: "hidden", timeout: 5000 });
  console.log("✓ Unsaved indicator shown on edit and cleared after saving URL");

  // 1c. Verify global shop selector and webhook shop dropdown both load > 3 dynamic shops
  const globalShopOptions = await page.locator("#test-control-shop option").count();
  assert.ok(globalShopOptions >= 10, `Expected >= 10 global shop options (ALL + 9 shops), got ${globalShopOptions}`);
  console.log(`✓ Global shop selector dynamically loaded ${globalShopOptions - 1} shops`);

  // 1d. Verify filter dropdown includes Code 2 and Code 29
  const filterSelect = page.locator("select").filter({ hasText: "Tất cả mã sự kiện" });
  const filterHtml = await filterSelect.innerHTML();
  assert.ok(filterHtml.includes('value="2"'), "Filter missing Code 2");
  assert.ok(filterHtml.includes('value="29"'), "Filter missing Code 29");
  console.log("✓ Webhook filter includes Code 2 and Code 29");

  // 1e. Verify Order SN input syncs into JSON textarea and dispatch updates KPI + shows response_body
  const orderSnInput = page.locator("input[placeholder*='261026TEST001']");
  const testSn = `E2EWH${Date.now().toString(36).toUpperCase()}`;
  await orderSnInput.fill(testSn);
  const textareaVal = await page.locator("textarea").first().inputValue();
  assert.ok(textareaVal.includes(testSn), "ordersn input did not sync into JSON data textarea");
  console.log("✓ Order SN synced into JSON data payload:", testSn);

  const beforeLogsCount = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll("[aria-label='Tổng quan nền tảng'] > div"));
    const whCard = cards[1];
    return parseInt(whCard?.querySelectorAll("span")[1]?.textContent || "0", 10);
  });

  await page.locator("button", { hasText: "Bắn Thông Báo Webhook Này" }).click();
  await page.locator("td", { hasText: testSn }).first().waitFor({ state: "visible", timeout: 8000 });

  await page.waitForFunction(
    (prev) => {
      const cards = Array.from(document.querySelectorAll("[aria-label='Tổng quan nền tảng'] > div"));
      const whCard = cards[1];
      if (!whCard) return false;
      const val = parseInt(whCard.querySelectorAll("span")[1]?.textContent || "0", 10);
      return val > prev;
    },
    beforeLogsCount,
    { timeout: 8000 }
  );
  console.log("✓ Manual webhook dispatched and top KPI card updated live");

  // 1f. Open Xem Payload modal and verify response_body is rendered
  const row = page.locator("tr", { hasText: testSn }).first();
  await row.locator("button", { hasText: "Xem Payload" }).click();
  await page.locator("text=Phản hồi máy chủ nhận (HTTP 200)").waitFor({ state: "visible", timeout: 5000 });
  await page.locator("pre", { hasText: "shopee-mock-webhook-sink" }).waitFor({ state: "visible", timeout: 5000 });
  await page.locator("button", { hasText: "Đóng" }).click();
  console.log("✓ Inspect modal displays response_body from remote sink");

  console.log("\n=== 2. E2E: Fault Injection Tab (Sliding-Window Rate Limit + KPI Sync + SmartOmni API) ===");
  await page.locator("button", { hasText: "Mô phỏng lỗi & Độ trễ" }).click();
  await page.locator("h2", { hasText: /Fault Injection Engine/ }).waitFor({ state: "visible", timeout: 8000 });

  // Set rateLimitPerMin = 2 and enable rateLimitEnabled
  const limitInput = page.locator("input[type='number']").first();
  await limitInput.fill("2");
  await limitInput.blur();
  await page.waitForTimeout(300);

  const rateLimitToggle = page.locator("input[aria-label='Kích hoạt 429 Rate Limit']");
  if (!(await rateLimitToggle.isChecked())) {
    await page.locator("label[title='Bật/Tắt giả lập 429']").click();
  }

  // Verify top KPI card immediately updates to >= 1 active fault without page reload
  await page.waitForFunction(
    () => {
      const cards = Array.from(document.querySelectorAll("[aria-label='Tổng quan nền tảng'] > div"));
      const faultCard = cards[2];
      if (!faultCard) return false;
      const val = parseInt(faultCard.querySelectorAll("span")[1]?.textContent || "0", 10);
      return val >= 1;
    },
    null,
    { timeout: 8000 }
  );
  console.log("✓ Active Faults KPI card updated live after enabling rate limit");

  // Verify real SmartOmni Open API v2 signed calls obey sliding-window rateLimitPerMin = 2
  const r1 = await callSignedPublicApi();
  const r2 = await callSignedPublicApi();
  const r3 = await callSignedPublicApi();
  assert.equal(r1.status, 200, "1st SmartOmni API call should pass");
  assert.equal(r1.json.error, "");
  assert.equal(r2.status, 200, "2nd SmartOmni API call should pass");
  assert.equal(r2.json.error, "");
  assert.equal(r3.status, 429, "3rd SmartOmni API call should hit 429 rate limit");
  assert.equal(r3.json.error, "error_rate_limit");
  assert.ok(r3.headers.get("retry-after"), "429 response should include Retry-After header");
  console.log("✓ SmartOmni signed API obeyed rateLimitPerMin=2 (200, 200, 429 + Retry-After)");

  // Reset faults via UI button and verify KPI returns to 0 and API returns 200
  await page.locator("button", { hasText: "Khôi phục chuẩn" }).click();
  await page.waitForFunction(
    () => {
      const cards = Array.from(document.querySelectorAll("[aria-label='Tổng quan nền tảng'] > div"));
      const faultCard = cards[2];
      if (!faultCard) return false;
      const val = parseInt(faultCard.querySelectorAll("span")[1]?.textContent || "0", 10);
      return val === 0;
    },
    null,
    { timeout: 8000 }
  );
  const r4 = await callSignedPublicApi();
  assert.equal(r4.status, 200, "SmartOmni API should return 200 after reset");
  assert.equal(r4.json.error, "");
  console.log("✓ Reset restored KPI to 0 and SmartOmni API to 200 OK");

  assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join("; ")}`);
  console.log("\n🎉 ALL WEBHOOK & FAULT INJECTION E2E TESTS PASSED! 🎉\n");
} finally {
  await browser.close();
}
