// The welcome page at "/" through real browser input (desktop): shown on every visit (also with saved work, no timer),
// Enter Website visible without scrolling and leading to Home (/home), Back/Forward/refresh, language kept into Home,
// direct section links never sent through it, old "/#…" links forwarded, saved work unchanged, light page (no 3D, no
// editor), page errors and missing files.
// Usage: node welcome.mjs [en|ar] [width] [base URL]
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const locale = process.argv[2] ?? "en", width = Number(process.argv[3] ?? 1440);
const base = process.argv[4] ?? "http://127.0.0.1:3031";
const msg = (l, file) => JSON.parse(readFileSync(new URL(`../../../../apps/web/messages/${l}/${file}.json`, import.meta.url)));
const L = msg(locale, "labs"), C = msg(locale, "core");
const other = locale === "ar" ? "en" : "ar";
const W = L.learning.welcome, N = C.nav, P = L.simplePc.planner, T = L.simplePc;
const W2 = msg(other, "labs").learning.welcome, N2 = msg(other, "core").nav;
const artifacts = process.env.VTE_SHOTS ?? "/private/tmp/vte-welcome";
mkdirSync(artifacts, { recursive: true });
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
let passed = 0, failed = 0;
function check(name, condition, detail = "") {
  console.log(`${condition ? "PASS" : "FAIL"} ${name}${condition ? "" : `: ${detail}`}`);
  if (condition) passed++; else { failed++; process.exitCode = 1; }
}
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const context = await browser.newContext({ viewport: { width, height: 1000 } });
await context.addCookies([{ name: "ytl_locale", value: locale, url: base }]);
const page = await context.newPage();
page.setDefaultTimeout(25000);
const errors = [], missing = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("response", (r) => { const u = new URL(r.url()); if (u.origin === new URL(base).origin && /^\/(_next|assets|runtime)\//.test(u.pathname) && r.status() >= 400) missing.push(`${r.status()} ${u.pathname}`); });
const settle = (ms = 700) => page.waitForTimeout(ms);
const press = async (l) => { await l.scrollIntoViewIfNeeded(); await l.click(); await settle(); };
const path = () => new URL(page.url()).pathname + new URL(page.url()).search + new URL(page.url()).hash;
const nav = page.locator("header nav"); // by place, so it is found in either language
const current = async () => (await nav.locator('[aria-current="page"]').allInnerTexts()).join("|");
const enter = (label = W.enter) => page.getByRole("link", { name: label, exact: true }).first();
const isWelcome = async () => (await page.locator("#intro-title").count()) === 1;
const storage = () => page.evaluate(() => JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)]))));
async function shot(name) { await page.evaluate(() => window.scrollTo(0, 0)); await settle(300); await page.screenshot({ path: join(artifacts, `${name}-${locale}-${width}.png`) }); }

try {
  // ---- A first visit ----
  await page.goto(`${base}/`);
  await page.waitForSelector("#intro-title");
  await settle(800);
  check("/: the welcome page, with the VTE name as its heading", (await page.locator("h1").first().innerText()) === C.site.name);
  check("/: title is the site name, page language and direction match", (await page.title()) === C.site.name && (await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir].join())) === `${locale},${locale === "ar" ? "rtl" : "ltr"}`, await page.evaluate(() => [document.title, document.documentElement.lang, document.documentElement.dir].join()));
  check("/: explains both paths, the PC journey and how to start", (await page.getByRole("heading", { name: W.pcTitle }).count()) === 1 && (await page.getByRole("heading", { name: W.codeTitle }).count()) === 1 && (await page.getByRole("list", { name: W.journeyLabel }).getByRole("listitem").count()) === 3 && (await page.getByRole("heading", { name: W.startTitle }).count()) === 1);
  check("/: names only the languages that run in the browser as running; the runner languages are described as not runnable here", (await page.getByText(W.codeFact1, { exact: true }).count()) === 1 && (await page.getByText(W.codeServerOff, { exact: true }).count()) === 1);
  const box = await enter().boundingBox();
  check("/: Enter Website is visible without scrolling (1000 px tall window)", !!box && box.y >= 0 && box.y + box.height <= 1000, JSON.stringify(box));
  await page.setViewportSize({ width, height: 700 });
  const short = await enter().boundingBox();
  check("/: …and in a 700 px tall window", !!short && short.y + short.height <= 700, JSON.stringify(short));
  await page.setViewportSize({ width, height: 1000 });
  check("/: no page of the header is marked current", (await current()) === "");
  check("/: no 3D scene and no code editor", (await page.locator("canvas").count()) === 0 && (await page.locator("textarea").count()) === 0);
  await settle(3000);
  check("/: stays on the welcome page (no timer or redirect)", path() === "/" && await isWelcome());
  await shot("welcome");

  // ---- Enter Website, Back, Forward, refresh ----
  await press(enter());
  await page.waitForURL((u) => new URL(u).pathname === "/home");
  await page.waitForSelector("#welcome-title");
  check("Enter Website opens Home at /home, marked current in the header", path() === "/home" && (await current()) === N.home);
  await page.goBack();
  await page.waitForSelector("#intro-title");
  check("Back returns to the welcome page", path() === "/" && await isWelcome());
  await page.goForward();
  await page.waitForSelector("#welcome-title");
  check("Forward returns to Home", path() === "/home");
  await page.reload();
  await page.waitForSelector("#welcome-title");
  check("refreshing Home stays on Home", path() === "/home" && !(await isWelcome()));
  await press(page.locator("header a.site-name"));
  await page.waitForSelector("#intro-title");
  check("the VTE name in the header leads to the welcome page", path() === "/");
  await press(enter());
  await page.waitForURL((u) => new URL(u).pathname === "/home");

  // ---- Saved work: build progress and a draft, then the welcome page again ----
  await page.goto(`${base}/parts`);
  await page.waitForSelector("#planner-title");
  await press(page.getByRole("radio", { name: new RegExp(`^${escape(P.purposes.gaming.name)}`) }));
  await press(page.getByRole("button", { name: P.helpMe, exact: true }));
  await press(page.getByRole("button", { name: P.start, exact: true }));
  await page.waitForSelector("canvas");
  await settle(3000);
  const lab = page.locator("section[aria-labelledby='simple-pc-title']");
  await press(lab.getByRole("group", { name: T.partsLabel, exact: true }).getByRole("button").filter({ hasText: /14600K/ }).first());
  await press(lab.locator("[class*=actionCard] [class*=installButton]").first());
  await page.goto(`${base}/programming`);
  await page.waitForSelector("textarea");
  await page.locator("#programming textarea").fill('console.log("welcome kept")');
  await settle(500);
  const saved = await storage();
  const progress = JSON.parse(JSON.parse(saved).ytl_pc_plan_progress_v1 ?? "null");
  check("saved work exists: a planned build with an installed part and a programming draft", progress?.history?.length > 0 && JSON.parse(JSON.parse(saved).ytl_learning_code_v1).drafts.javascript === 'console.log("welcome kept")');
  await page.goto(`${base}/`);
  await page.waitForSelector("#intro-title");
  await settle(2500);
  check("a returning visitor with saved work still gets the welcome page at /", path() === "/" && await isWelcome());
  await press(enter());
  await page.waitForSelector("#welcome-title");
  await settle(800);
  check("…Enter Website then offers to continue the saved assembly", (await page.locator("#welcome").getByRole("link", { name: L.learning.home.resume, exact: true }).getAttribute("href")) === "/pc");
  check("…and the welcome page and Home changed nothing that was saved", (await storage()) === saved);

  // ---- Language: switched on the welcome page, kept into Home, then back ----
  await page.goto(`${base}/`);
  await page.waitForSelector("#intro-title");
  await press(page.locator(`button.locale-switch[lang="${other}"]`));
  await page.waitForFunction((l) => document.documentElement.lang === l, other);
  await settle(1000);
  check("switching language on the welcome page keeps it, in the other language", path() === "/" && (await enter(W2.enter).count()) === 1);
  await press(enter(W2.enter));
  await page.waitForSelector("#welcome-title");
  check("…and Home opens in that language", path() === "/home" && (await page.evaluate(() => document.documentElement.lang)) === other && (await current()) === N2.home);
  await press(page.locator(`button.locale-switch[lang="${locale}"]`));
  await page.waitForFunction((l) => document.documentElement.lang === l, locale);
  await settle(800);

  // ---- Direct links never pass through the welcome page; old "/#…" links are forwarded ----
  for (const [route, ready] of [["/parts", "#planner-title"], ["/pc", "canvas"], ["/programming", "textarea"], ["/pc?practice=1", "canvas"], ["/network", "h1"], ["/projects", "h1"]]) {
    await page.goto(`${base}${route}`);
    await page.waitForSelector(ready);
    await settle(600);
    check(`${route} opens directly, without the welcome page`, path() === route && !(await isWelcome()));
  }
  await page.goto(`${base}/#programming`);
  await page.waitForURL((u) => new URL(u).pathname === "/programming");
  check("an old /#programming link opens Programming", path() === "/programming");
  await page.goto(`${base}/#pc-builder`);
  await page.waitForURL((u) => new URL(u).pathname === "/home");
  check("an old /#pc-builder link opens Home at its learning paths", path() === "/home#pc-builder");
  await page.goto(`${base}/no-such-page`);
  await page.waitForSelector("h1");
  await press(page.getByRole("link", { name: C.states.notFound.home, exact: true }));
  await page.waitForURL((u) => new URL(u).pathname === "/home");
  check("the not-found page's home link opens Home", path() === "/home");
  await page.goto(`${base}/`);
  await page.waitForSelector("#intro-title");
  // The sections themselves record which screen was used last; the work itself (progress, Undo groups, draft) must be intact.
  const work = (all) => { const s = JSON.parse(all), p = JSON.parse(s.ytl_pc_plan_progress_v1); return JSON.stringify([p.plan, p.history, p.groups, JSON.parse(s.ytl_pc_plan_v1).build, JSON.parse(s.ytl_learning_code_v1).drafts]); };
  check("after visiting every section directly, the build, its progress and Undo groups, and the draft are unchanged", work(await storage()) === work(saved));

  // ---- Weight: what the welcome page loads in a fresh browser ----
  const fresh = await browser.newContext({ viewport: { width, height: 1000 } });
  await fresh.addCookies([{ name: "ytl_locale", value: locale, url: base }]);
  const p = await fresh.newPage();
  let bytes = 0, three = false;
  p.on("response", async (r) => { if (/\.js(\?|$)/.test(r.url())) { try { const b = await r.body(); bytes += b.length; if (b.includes("THREE.WebGLRenderer")) three = true; } catch {} } });
  await p.goto(`${base}/`, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  console.log(`MEASURE /: ${(bytes / 1024).toFixed(0)} KiB of scripts, 3D engine loaded: ${three}`);
  check("/ does not load the 3D engine", !three);
  await fresh.close();
} catch (e) {
  check("run completed without an exception", false, String(e));
} finally {
  check("no uncaught page errors", errors.length === 0, errors.join(" | "));
  check("no missing site files (/_next, /assets, /runtime)", missing.length === 0, missing.slice(0, 5).join(" | "));
  console.log(`${passed} passed, ${failed} failed`);
  await browser.close();
}
