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

async function open(width, { hash = "", reducedMotion = "no-preference", height = 844 } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion });
  const page = await context.newPage();
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  /* Context-wide, so tabs opened by links are blocked from the network too. */
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== ORIGIN || url.pathname.startsWith("/_vercel")) return route.abort();
    const path = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
    try {
      await route.fulfill({ body: await readFile(join(DIST, path)), contentType: MIME[extname(path)] || "application/octet-stream" });
    } catch { await route.fulfill({ status: 404, body: "" }); }
  });
  await page.goto(`${ORIGIN}/${hash}`);
  await page.waitForFunction(() => document.querySelector("#contact form") && !document.querySelector("[data-loading]"));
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
    /* In the deck a card is only clickable while on top, so go there the way a user would. */
    const dot = page.getByRole("button", { name: "Go to Gap Sense" });
    if (await dot.count()) { await dot.click(); await page.waitForTimeout(1800); }
    else { await link.scrollIntoViewIfNeeded(); await page.waitForTimeout(500); }
    const [popup] = await Promise.all([page.waitForEvent("popup", { timeout: 8000 }), link.click({ timeout: 8000 })]);
    await popup.close();
    assert.equal(await page.getByRole("dialog").count(), 0);
  });
  await check(`${width} no page errors`, async () => assert.deepEqual(page.errors, []));
  await page.context().close();

  for (const id of ["projects", "skills", "experience", "contact"]) {
    await check(`${width} deep link #${id}`, async () => {
      const p = await open(width, { hash: `#${id}` });
      try { await near(p, id); } finally { await p.context().close(); }
    });
  }
}
await check("reduced motion: no sparks, still background, dialog opens", async () => {
  const p = await open(1440, { reducedMotion: "reduce" });
  assert.equal(await p.locator("#projects canvas").count(), 1, "only the Waves canvas should remain");
  await p.locator('header a[href="#projects"]').click();
  const frame = () => p.locator("#projects canvas").evaluate((c) => c.toDataURL());
  const before = await frame();
  await p.waitForTimeout(600);
  assert.ok(before === (await frame()), "background still animating");
  await p.getByRole("button", { name: /Open details for .*QID/ }).click();
  await p.getByRole("dialog").waitFor();
  assert.deepEqual(p.errors, []);
  await p.context().close();
});

/* Scroll stack: every card is fully readable when on top, every panel pins, then gets covered. */
for (const [width, height, reducedMotion] of [[1280, 640], [1366, 768], [1920, 1080], [1525, 786, "reduce"]]) {
  const p = await open(width, { height, reducedMotion });
  const jump = async (y) => { await p.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y); await p.waitForTimeout(250); };
  await check(`${width}x${height} cards readable on top of the deck`, async () => {
    assert.equal(await p.locator("[data-stack-card]").count(), 5);
    assert.equal(await p.getByRole("button", { name: /Enable slides|Grid view/ }).count(), 0);
    // Measure after the section has straightened, not through its entrance perspective.
    await jump(await top(p, "projects"));
    const start = await p.evaluate(() => {
      const s = document.querySelector("[data-stack-stage]");
      return s.parentElement.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(s).top);
    });
    for (let i = 0; i < 5; i++) {
      const step = await p.evaluate(() => {
        const s = document.querySelector("[data-stack-stage]");
        return (s.parentElement.offsetHeight - s.offsetHeight) / 4.3; // 4 slides + the last card's hold
      });
      const deck = (n) => p.evaluate((k) => {
        const card = document.querySelectorAll("[data-stack-card]")[k];
        const copy = card.querySelector("[data-copy]");
        const stage = document.querySelector("[data-stack-stage]");
        return { x: new DOMMatrix(getComputedStyle(card).transform).e,
          pinned: Math.abs(stage.getBoundingClientRect().top - parseFloat(getComputedStyle(stage).top)) < 2,
          copy: [...copy.firstElementChild.children, copy.lastElementChild].map((e) => +getComputedStyle(e).opacity),
          dots: +getComputedStyle(document.querySelector('[role="group"][aria-label="Projects"]')).opacity };
      }, n);
      /* The card must rest, fully readable, across at least 56% of its scroll step. */
      for (const at of [i - 0.28, i, i + 0.28]) {
        if (at < 0) continue;
        await jump(Math.round(start + at * step));
        const d = await deck(i);
        assert.ok(Math.abs(d.x) < 1 && d.copy.every((o) => o > 0.99) && d.dots > 0.9 && d.pinned, `card ${i} not resting at ${at}: ${JSON.stringify(d)}`);
      }
      await jump(Math.round(start + i * step));
      const r = await p.evaluate((n) => {
        const card = document.querySelectorAll("[data-stack-card]")[n];
        const b = card.getBoundingClientRect();
        const body = card.querySelector("h3").parentElement.parentElement;
        return { top: b.top, bottom: b.bottom, vh: innerHeight, over: body.scrollHeight - body.clientHeight,
          textEnd: body.lastElementChild.getBoundingClientRect().bottom,
          hit: card.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)),
          current: [...document.querySelectorAll('[aria-label^="Go to"]')].findIndex((d) => d.getAttribute("aria-current") === "true") };
      }, i);
      assert.ok(r.top >= 66 && r.bottom <= r.vh && r.over <= 1 && r.textEnd <= r.bottom && r.hit && r.current === i, `card ${i} ${JSON.stringify(r)}`);
      await p.waitForFunction((t) => {
        const el = document.querySelector("[data-nav-chapter]");
        return el?.textContent === t && getComputedStyle(el).opacity === "1" && el.scrollWidth <= el.clientWidth;
      }, ["QID", "Gap Sense", "Cuanify", "Luxe News", "Smart Fan CV Control"][i], { timeout: 3000 });
      await p.waitForTimeout(500);
      if (SHOTS) await p.screenshot({ path: join(SHOTS, `deck-${width}-${i}.png`) });
      if (i === 4) break;
      const nextLeft = await p.evaluate((n) => document.querySelectorAll("[data-stack-card]")[n].getBoundingClientRect().left, i + 1);
      assert.ok(nextLeft >= width, `card ${i + 1} peeks in at rest: left=${nextLeft}`);
      await jump(Math.round(start + (i + 0.5) * step));
      const m = await p.evaluate((n) => {
        const t = new DOMMatrix(getComputedStyle(document.querySelectorAll("[data-stack-card]")[n]).transform);
        const card = document.querySelectorAll("[data-stack-card]")[n].getBoundingClientRect();
        return { x: t.e, y: t.f, top: card.top, nav: document.querySelector("header nav").getBoundingClientRect().bottom };
      }, i + 1);
      assert.ok(m.x > 200 && Math.abs(m.y) < 1 && m.top >= m.nav, `card ${i + 1} not sliding sideways ${JSON.stringify(m)}`);
      if (SHOTS) await p.screenshot({ path: join(SHOTS, `slide-${width}-${i}.png`) });
      const mid = await deck(i + 1);
      assert.ok(mid.dots === 0 && mid.copy[0] > mid.copy.at(-1), `no stagger or dots visible mid-slide ${JSON.stringify(mid)}`);
    }
  });
  await check(`${width}x${height} panels pin and get covered`, async () => {
    for (const [id, next] of [["hero", "projects"], ["projects", "skills"], ["skills", "experience"], ["experience", "contact"]]) {
      const y = await p.evaluate((n) => document.getElementById(n).getBoundingClientRect().top + scrollY, next);
      await jump(y - height / 2);
      const incoming = p.locator(`#${next} [data-panel]`);
      const angle = () => incoming.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m23);
      assert.ok(Math.abs(await angle()) > 0.04, `${next} missing container perspective`);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
      const r = await p.evaluate(([a, b]) => {
        const panel = document.getElementById(a).querySelector("[data-panel]");
        const back = getComputedStyle(document.getElementById(a).querySelector("[data-backdrop]"));
        return { backed: back.visibility === "visible" && back.backgroundColor === getComputedStyle(panel).backgroundColor,
          scale: new DOMMatrix(getComputedStyle(panel).transform).a, nextTop: document.getElementById(b).getBoundingClientRect().top,
          pinned: Math.abs(panel.getBoundingClientRect().bottom - innerHeight) < innerHeight * 0.05,
          over: document.getElementById(b).contains(document.elementFromPoint(innerWidth / 2, innerHeight * 0.75)) };
      }, [id, next]);
      assert.ok(r.backed && r.pinned && r.over && r.scale < 0.98 && r.scale > 0.94, `${id} ${JSON.stringify(r)}`);
      if (SHOTS) await p.screenshot({ path: join(SHOTS, `panel-${width}-${id}.png`) });
      await jump(y);
      assert.ok(Math.abs(await top(p, next)) <= 1, `${next} not flush`);
      assert.ok(Math.abs(await angle()) < 0.001, `${next} still tilted at rest`);
      assert.equal(await p.locator(`header ul a[href="#${next}"]`).evaluate((a) => a.getAttribute("aria-current") === "location"), true, `nav not on ${next}`);
    }
    assert.deepEqual(p.errors, []);
  });
  await check(`${width}x${height} keyboard focus uncovers its card`, async () => {
    await p.getByRole("button", { name: "Open details for Smart Fan CV Control" }).focus();
    await p.keyboard.press("Shift+Tab");
    await p.waitForTimeout(400);
    const seen = await p.evaluate(() => {
      const b = document.activeElement.getBoundingClientRect();
      return document.activeElement.closest("[data-stack-card]")?.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2));
    });
    assert.ok(seen, "focused element is covered");
  });
  await p.context().close();
}
await check("desktop navbar refracts the rim and keeps links clear of section titles", async () => {
  const p = await open(1366, { height: 768, reducedMotion: "reduce" });
  try {
    const header = p.locator("header");
    const box = await header.boundingBox();
    assert.ok(box.x > 0 && box.y > 0, "desktop bar must float");
    assert.match(await header.evaluate((el) => getComputedStyle(el, "::before").backdropFilter), /url\(/);
    for (const id of ["projects", "skills", "experience", "contact"]) {
      await header.locator(`a[href="#${id}"]`).click();
      await near(p, id);
      await p.waitForFunction((key) => getComputedStyle(document.querySelector(`#${key} [data-panel]`)).transform === "none", id, { timeout: 3000 });
      assert.ok((await p.locator(`#${id} h2`).first().boundingBox()).y >= box.y + box.height, `${id} covered`);
    }
    assert.deepEqual(p.errors, []);
  } finally { await p.context().close(); }
});

await check("navbar lens bends the rim and leaves the centre still", async () => {
  const p = await open(1366, { height: 768, reducedMotion: "reduce" });
  try {
    await p.addStyleTag({ content: `
      .chapter-bar::after { display: none !important; }
      .chapter-bar nav { visibility: hidden !important; }
      .chapter-bar::before { backdrop-filter: url(#nav-lens) !important; background: none !important; box-shadow: none !important; }` });
    /* Every pixel stores its own row, so the filtered result reveals how far it moved. */
    await p.evaluate(() => {
      const c = Object.assign(document.createElement("canvas"), { width: 1366, height: 100 });
      c.style.cssText = "position:fixed;left:0;top:0;z-index:49";
      const ctx = c.getContext("2d");
      for (let y = 0; y < 100; y++) { ctx.fillStyle = `rgb(0 ${y * 2} 0)`; ctx.fillRect(0, y, 1366, 1); }
      document.body.append(c);
    });
    await p.waitForTimeout(400);
    const shot = (await p.screenshot({ clip: { x: 0, y: 0, width: 1366, height: 100 } })).toString("base64");
    const [topRim, centre, bottomRim] = await p.evaluate(async (data) => {
      const image = await createImageBitmap(new Blob([Uint8Array.from(atob(data), (s) => s.charCodeAt(0))]));
      const ctx = new OffscreenCanvas(1366, 100).getContext("2d");
      ctx.drawImage(image, 0, 0);
      return [16, 45, 73].map((y) => ctx.getImageData(683, y, 1, 1).data[1] / 2 - y);
    }, shot);
    assert.ok(Math.abs(centre) <= 1 && topRim > 4 && bottomRim < -4, `shift ${[topRim, centre, bottomRim]}`);
  } finally { await p.context().close(); }
});

await check("navbar: tone follows section, line fills, menu closes with Escape", async () => {
  for (const width of [390, 768, 1366]) {
    const p = await open(width, { height: width === 1366 ? 768 : 844 });
    const seen = [];
    for (const id of ["hero", "projects", "skills", "experience", "contact"]) {
      await p.evaluate((i) => window.scrollTo({ top: document.getElementById(i).getBoundingClientRect().top + scrollY + 4, behavior: "instant" }), id);
      await p.waitForTimeout(900);
      seen.push(await p.locator("header").evaluate((h) => getComputedStyle(h, innerWidth >= 1200 ? "::before" : null).backgroundColor));
      if (SHOTS) await p.screenshot({ path: join(SHOTS, `nav-${width}-${id}.png`) });
    }
    const [logoLeft, headingLeft] = await p.evaluate(() => [document.querySelector("header nav a"), document.querySelector("#projects h2")].map((e) => e.getBoundingClientRect().left));
    if (width < 1280) assert.ok(Math.abs(logoLeft - headingLeft) <= 1, `gutter ${logoLeft} vs ${headingLeft}`);
    const [clear, dark, light] = ["rgba(0, 0, 0, 0)", "rgba(13, 13, 12, 0.8)", "rgba(248, 248, 246, 0.8)"];
    const rim = "rgba(25, 24, 22, 0.32)", frost = "rgba(252, 251, 248, 0.32)";
    assert.deepEqual(seen, width >= 1200 ? [rim, frost, frost, frost, rim] : [clear, light, light, light, dark], `tone at ${width}`);
    await p.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await p.waitForTimeout(400);
    const read = await p.evaluate(() => ["projects", "skills", "experience", "contact"].map((i) => +document.querySelector("header").style.getPropertyValue(`--read-${i}`)));
    assert.ok(read.every((v) => v > 0.99), `lines at page end ${read}`);
    if (width < 768) {
      await p.evaluate(() => window.scrollTo({ top: document.getElementById("skills").getBoundingClientRect().top + scrollY, behavior: "instant" }));
      await p.getByRole("button", { name: "Open menu" }).click();
      await p.waitForTimeout(700);
      if (SHOTS) await p.screenshot({ path: join(SHOTS, `nav-${width}-menu.png`) });
      assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector("header")).backgroundColor), "rgb(248, 248, 246)", "open menu not solid");
      await p.keyboard.press("Escape");
      await p.waitForTimeout(600);
      assert.equal(await p.locator("header ul:visible").count(), 0, "menu still open");
      assert.equal(await p.evaluate(() => document.activeElement.getAttribute("aria-label")), "Open menu");
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});
await check("skills: every category lights up in order without moving the layout", async () => {
  const names = ["Languages", "Frontend", "Backend", "AI & ML", "Cloud", "Tools"];
  for (const [width, height] of [[390, 844], [1024, 768], [1280, 640], [1525, 786], [1920, 1080]]) {
    /* Reduced motion on purpose: desktop scroll effects must not depend on the OS setting. */
    const p = await open(width, { height, reducedMotion: "reduce" });
    const text = await p.locator("#skills").innerText();
    for (const t of ["GitHub Actions (CI/CD)", "AWS Academy training", "Smart Fan CV Control"]) assert.ok(text.includes(t), `${width} missing ${t}`);
    const r = await p.evaluate(async () => {
      const rows = [...document.querySelector("[data-skill-list]").children];
      const wrapper = document.getElementById("skills"), panel = wrapper.querySelector("[data-panel]");
      const from = wrapper.getBoundingClientRect().top + scrollY, to = from + Math.max(0, panel.offsetHeight - innerHeight);
      const order = [], peak = rows.map(() => 0), cut = new Set(), heights = new Set();
      for (let y = from; ; y = Math.min(to, y + 40)) {
        scrollTo({ top: y, behavior: "instant" });
        await new Promise((f) => setTimeout(f, 50));
        rows.forEach((row, i) => { peak[i] = Math.max(peak[i], +row.style.getPropertyValue("--focus")); });
        const i = rows.findIndex((row) => row.hasAttribute("data-current"));
        if (order.at(-1) !== i) order.push(i);
        heights.add(panel.offsetHeight);
        for (const e of panel.querySelectorAll("h3, .skill-use p")) {
          const b = e.getBoundingClientRect();
          if (e.scrollWidth > e.clientWidth + 1 || b.right > innerWidth) cut.add(e.textContent);
        }
        if (y >= to) break;
      }
      for (const e of panel.querySelectorAll("h3")) {
        const s = getComputedStyle(e);
        if (parseFloat(s.lineHeight) < parseFloat(s.fontSize)) cut.add(`${e.textContent} lines collide`);
      }
      return { order, peak, cut: [...cut], heights: heights.size, screens: +(panel.offsetHeight / innerHeight).toFixed(2), overflow: document.documentElement.scrollWidth - innerWidth };
    });
    console.log("  skills", width, JSON.stringify(r));
    assert.ok(!r.cut.length && r.heights === 1 && r.overflow <= 0, `${width} ${JSON.stringify(r)}`);
    if (width < 1024) assert.deepEqual([r.order, Math.max(...r.peak)], [[-1], 0], `${width} must stay a plain list`);
    else {
      assert.deepEqual(r.order, names.map((_, i) => i), `${width} order`);
      assert.ok(r.peak.every((v) => v > 0.98), `${width} a row never lights up ${r.peak}`);
      const nav = await p.evaluate(() => { const e = document.querySelector("[data-nav-chapter]"); return [e?.textContent, e && e.scrollWidth > e.clientWidth]; });
      assert.deepEqual(nav, [names.at(-1), false], `${width} nav`);
    }
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});
await check("no section text shows in the gap above the floating navbar", async () => {
  for (const [width, height] of [[1280, 640], [1525, 786]]) {
    const p = await open(width, { height, reducedMotion: "reduce" });
    const leaks = [];
    for (const id of ["projects", "skills", "experience"]) {
      const [from, length] = await p.evaluate((i) => {
        const s = document.getElementById(i);
        return [s.getBoundingClientRect().top + scrollY, s.querySelector("[data-panel]").offsetHeight - innerHeight];
      }, id);
      /* Runs past the end so the receding panel is covered too. */
      for (let y = from; y <= from + length + height * 0.6; y += 90) {
        await p.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y);
        await p.waitForTimeout(60);
        const shot = (await p.screenshot({ clip: { x: 60, y: 0, width: width - 120, height: 8 } })).toString("base64");
        const spread = await p.evaluate(async (data) => {
          const image = await createImageBitmap(new Blob([Uint8Array.from(atob(data), (s) => s.charCodeAt(0))]));
          const ctx = new OffscreenCanvas(image.width, image.height).getContext("2d");
          ctx.drawImage(image, 0, 0);
          const d = ctx.getImageData(0, 0, image.width, image.height).data;
          let min = 255, max = 0;
          for (let i = 0; i < d.length; i += 4) { min = Math.min(min, d[i + 1]); max = Math.max(max, d[i + 1]); }
          return max - min;
        }, shot);
        if (spread > 16) leaks.push(`${id}@${Math.round(y - from)}:${spread}`);
      }
    }
    assert.deepEqual(leaks, [], `${width} leaks`);
    await p.context().close();
  }
});
await check("experience: all chapters on the page, list stays put and tracks them", async () => {
  const names = ["Work", "Leadership", "Education", "Certifications"];
  const list = '[aria-label="Experience chapters"]';
  for (const [width, height] of [[320, 700], [390, 844], [1024, 768], [1280, 640], [1366, 768], [1920, 1080], [2560, 1300]]) {
    const p = await open(width, { height });
    const text = await p.locator("#experience").innerText();
    for (const t of ["Software Engineer Intern", "Sep 2025 – Sep 2026", "GPA 3.49", "Cloud Foundations"]) assert.ok(text.includes(t), `${width} missing ${t}`);
    const cut = await p.evaluate(() => [...document.querySelectorAll("#experience h3, #experience h4, #experience p")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
    assert.deepEqual(cut, [], `${width} truncated text`);
    assert.equal(await p.locator(`${list}:visible`).count(), width < 1024 ? 0 : 1);
    if (width < 1024) {
      for (const n of names) {
        await p.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: "instant" }), `experience-${n.toLowerCase()}`);
        await p.waitForTimeout(900);
        if (SHOTS) await p.screenshot({ path: join(SHOTS, `exp-${width}-${n}.png`) });
      }
      await p.context().close();
      continue;
    }
    for (const n of names) {
      await p.locator(`${list} button`, { hasText: n }).click();
      await p.waitForTimeout(2200);
      const r = await p.evaluate(([l, id]) => {
        const b = document.querySelector(`#${id} h3`).getBoundingClientRect();
        const el = document.querySelector("[data-nav-chapter]");
        return { current: document.querySelector(`${l} [aria-current]`)?.textContent, nav: el?.textContent, cut: el && el.scrollWidth > el.clientWidth,
          listTop: Math.round(document.querySelector(l).getBoundingClientRect().top), h3: b.top, vh: innerHeight,
          seen: document.getElementById(id).contains(document.elementFromPoint(b.left + 20, b.top + b.height / 2)),
          opacity: getComputedStyle(document.querySelector(`#${id} > div`)).opacity,
          contactTop: document.getElementById("contact").getBoundingClientRect().top };
      }, [list, `experience-${n.toLowerCase()}`]);
      assert.ok(r.current === n && r.nav === n && !r.cut && r.seen && r.opacity === "1" && r.h3 > 64 && r.h3 < r.vh * 0.5 && Math.abs(r.listTop - 112) <= 1 && r.contactTop >= r.vh - 1, `${width} ${n} ${JSON.stringify(r)}`);
      if (SHOTS) await p.screenshot({ path: join(SHOTS, `exp-${width}-${n}.png`) });
    }
    /* Plain scrolling must light up every chapter in order. */
    const order = await p.evaluate(async (l) => {
      const box = document.getElementById("experience").getBoundingClientRect();
      const from = box.top + scrollY, out = [];
      for (let y = from; y < from + box.height - innerHeight; y += 60) {
        scrollTo({ top: y, behavior: "instant" });
        await new Promise((f) => setTimeout(f, 40));
        const t = document.querySelector(`${l} [aria-current]`).textContent;
        if (out.at(-1) !== t) out.push(t);
      }
      return out;
    }, list);
    assert.deepEqual(order, names, `${width} order`);
    assert.deepEqual(p.errors, []);
    await p.context().close();
  }
});
await check("resizing during a panel entrance clears perspective on mobile", async () => {
  const p = await open(1525, { height: 786, reducedMotion: "reduce" });
  try {
    await p.evaluate(() => scrollBy({ top: document.getElementById("projects").getBoundingClientRect().top - innerHeight / 2, behavior: "instant" }));
    await p.waitForFunction(() => getComputedStyle(document.querySelector("#projects [data-panel]")).transform.startsWith("matrix3d"), null, { timeout: 3000 });
    await p.setViewportSize({ width: 390, height: 844 });
    await p.locator("[data-stack-stage]").waitFor({ state: "detached" });
    assert.ok(await p.locator("[data-panel]").evaluateAll((els) => els.every((el) => getComputedStyle(el).transform === "none")));
  } finally { await p.context().close(); }
});
await check("no pinning on narrow or short screens", async () => {
  for (const [width, height] of [[390, 844], [1279, 786], [1525, 639]]) {
    const p = await open(width, { height });
    assert.equal(await p.locator("[data-stack-card]").count(), 0);
    assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector("#hero [data-panel]")).position), "relative");
    await p.context().close();
  }
});

await browser.close();
console.log(failures.length ? `${failures.length} FAILED` : "ALL PASS");
process.exit(failures.length ? 1 : 0);
