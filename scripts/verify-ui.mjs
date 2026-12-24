/* Smoke check for navigation, case-study dialog and QID content.
 * Serves dist/ through Playwright route interception: no port is opened and
 * every external request is blocked.
 * Usage: npm run build && node scripts/verify-ui.mjs [screenshotDir]
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const DIST = fileURLToPath(new URL("../dist", import.meta.url));
const ORIGIN = "https://portfolio.invalid";
const SHOTS = process.argv[2];
const MIME = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".avif": "image/avif", ".woff": "font/woff", ".woff2": "font/woff2", ".mp4": "video/mp4",
};

const browser = await chromium.launch();
const failures = [];
const check = async (name, fn) => {
  try { await fn(); console.log("PASS", name); }
  catch (e) { failures.push(name); console.log("FAIL", name, "::", e.message.split("\n").slice(0, 4).join(" ")); }
};

async function open(width, { hash = "", reducedMotion = "no-preference" } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion });
  const page = await context.newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN || url.pathname.startsWith("/_vercel")) return route.abort();
    const path = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
    try {
      await route.fulfill({ body: await readFile(join(DIST, path)), contentType: MIME[extname(path)] || "application/octet-stream" });
    } catch { await route.fulfill({ status: 404, body: "" }); }
  });
  await page.goto(`${ORIGIN}/${hash}`);
  await page.locator("#contact").waitFor({ state: "attached" });
  await page.waitForTimeout(1500);
  return page;
}
const top = (page, id) => page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id);
const near = async (page, id) => { const t = await top(page, id); assert.ok(Math.abs(t) < 150, `${id} top=${t}`); };

for (const width of [390, 1440]) {
  const page = await open(width);
  await check(`${width} no horizontal overflow`, async () => {
    const [s, c] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    assert.ok(s <= c, `${s} > ${c}`);
  });
  await check(`${width} nav updates hash and scrolls`, async () => {
    if (width < 768) {
      const toggle = page.getByRole("button", { name: "Open menu" });
      const box = await toggle.boundingBox();
      assert.ok(box.width >= 43 && box.height >= 43, `menu ${box.width}x${box.height}`);
      await toggle.click();
    }
    await page.locator('header a[href="#projects"]:visible').click();
    await page.waitForTimeout(2000);
    assert.equal(new URL(page.url()).hash, "#projects");
    await near(page, "projects");
  });
  if (SHOTS) await page.screenshot({ path: join(SHOTS, `projects-${width}.png`) });
  await check(`${width} filter exposes aria-pressed`, async () => {
    assert.equal(await page.locator('#projects button[aria-pressed="true"]').count(), 1);
  });
  await check(`${width} dialog focus trap, Escape, focus restore`, async () => {
    const card = page.getByRole("button", { name: /Open details for .*QID/ });
    await card.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    await page.waitForTimeout(900);
    const inside = () => page.evaluate(() => Boolean(document.activeElement.closest('[role="dialog"]')));
    assert.ok(await inside(), "initial focus outside dialog");
    for (const key of ["Shift+Tab", "Tab", "Tab", "Tab"]) {
      await page.keyboard.press(key);
      assert.ok(await inside(), `focus escaped on ${key}`);
    }
    const text = await dialog.innerText();
    for (const area of ["Fleet monitoring", "Dispatch and route planning", "Delivery confirmation", "Driver portal", "Customer tracking portal", "Delivery KPIs"]) {
      assert.ok(text.includes(area), `missing ${area}`);
    }
    for (const name of ["Depo Makassar", "Kalla Transport & Logistics"]) {
      assert.ok(await dialog.getByAltText(name, { exact: true }).evaluate((i) => i.complete && i.naturalWidth > 0), `logo ${name}`);
    }
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `qid-${width}.png`) });
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    assert.match(await page.evaluate(() => document.activeElement.getAttribute("aria-label") || ""), /QID/);
    assert.ok(!(await page.evaluate(() => document.body.classList.contains("overflow-hidden"))), "scroll still locked");
  });
  await check(`${width} card links do not open dialog`, async () => {
    const link = page.locator('#projects article a[target="_blank"]').first();
    await link.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const popup = page.waitForEvent("popup");
    await link.click();
    await (await popup).close();
    assert.equal(await page.getByRole("dialog").count(), 0);
  });
  await check(`${width} no page errors`, async () => assert.deepEqual(page.errors, []));
  await page.context().close();

  for (const id of ["projects", "contact"]) {
    await check(`${width} deep link #${id}`, async () => {
      const p = await open(width, { hash: `#${id}` });
      try { await near(p, id); } finally { await p.context().close(); }
    });
  }
}
await check("reduced motion: no sparks, still background, dialog opens", async () => {
  const p = await open(1440, { reducedMotion: "reduce" });
  assert.equal(await p.locator("#projects canvas").count(), 1, "only the Waves canvas should remain");
  await p.locator("#projects").scrollIntoViewIfNeeded();
  const frame = () => p.locator("#projects canvas").evaluate((c) => c.toDataURL());
  const before = await frame();
  await p.waitForTimeout(600);
  assert.ok(before === (await frame()), "background still animating");
  await p.getByRole("button", { name: /Open details for .*QID/ }).click();
  await p.getByRole("dialog").waitFor();
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

await browser.close();
console.log(failures.length ? `${failures.length} FAILED` : "ALL PASS");
process.exit(failures.length ? 1 : 0);
