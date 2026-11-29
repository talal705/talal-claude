// The four main pages through real browser input (desktop): direct entry and active navigation, old links, Back and
// Forward, language switching, the planner (add/remove, compatibility), the exact build into assembly, editing the
// plan (valid steps kept, invalid ones dropped), page titles, Home's resume link, programming drafts across pages,
// reloads, an immediate leave and language switching, every in-browser language run (and the runner languages shown
// as unavailable), repeated navigation without duplicate 3D canvases or editors, script weight per page, page errors
// and missing files.
// Usage: node four-pages.mjs [en|ar] [width] [base URL]
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const locale = process.argv[2] ?? "en", width = Number(process.argv[3] ?? 1440);
const base = process.argv[4] ?? "http://127.0.0.1:3031";
const msg = (file) => JSON.parse(readFileSync(new URL(`../../../../apps/web/messages/${locale}/${file}.json`, import.meta.url)));
const L = msg("labs"), C = msg("core");
const T = L.simplePc, P = T.planner, N = C.nav, H = L.learning.home;
const artifacts = process.env.VTE_SHOTS ?? "/private/tmp/vte-four-pages";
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
const errors = [], missing = [], warnings = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (/Too many active WebGL contexts|WebGL context lost/i.test(m.text())) warnings.push(m.text()); });
page.on("response", (r) => { const u = new URL(r.url()); if (u.origin === new URL(base).origin && /^\/(_next|assets)\//.test(u.pathname) && r.status() >= 400) missing.push(`${r.status()} ${u.pathname}`); });
const settle = (ms = 700) => page.waitForTimeout(ms);
const press = async (l) => { await l.scrollIntoViewIfNeeded(); await l.click(); await settle(); };
const plan = () => page.evaluate(() => JSON.parse(localStorage.getItem("ytl_pc_plan_v1") ?? "null")?.build);
const progress = () => page.evaluate(() => JSON.parse(localStorage.getItem("ytl_pc_plan_progress_v1") ?? "null"));
const path = () => new URL(page.url()).pathname + new URL(page.url()).search;
const nav = page.getByRole("navigation", { name: N.primary });
const navLink = (key) => nav.getByRole("link", { name: N[key], exact: true });
const current = async () => (await nav.locator('[aria-current="page"]').allInnerTexts()).join("|");
const lab = page.locator("section[aria-labelledby='simple-pc-title']");
const card = lab.locator("[class*=actionCard]");
const tile = (name) => lab.getByRole("group", { name: T.partsLabel, exact: true }).getByRole("button").filter({ hasText: name }).first();
const pcard = (model) => page.locator("#planner-catalog article").filter({ has: page.getByRole("heading", { name: model }) }).first();
async function install(name) {
  if ((await tile(name).getAttribute("aria-pressed")) !== "true") await press(tile(name));
  await press(card.locator("[class*=installButton]").first());
}
async function shot(name) { await page.evaluate(() => window.scrollTo(0, 0)); await settle(300); await page.screenshot({ path: join(artifacts, `${name}-${locale}-${width}.png`) }); }

try {
  // ---- Direct entry: each page, its heading and the active navigation link ----
  for (const [key, route, heading] of [["home", "/", L.learning.name], ["parts", "/parts", P.title], ["assembly", "/pc", P.noBuildTitle], ["programming", "/programming", N.programming]]) {
    await page.goto(`${base}${route}`);
    await page.waitForSelector("h1");
    await settle(800);
    check(`${route}: opens directly with its heading`, (await page.locator("h1").first().innerText()).includes(heading), await page.locator("h1").first().innerText());
    check(`${route}: the shared navigation marks ${N[key]} as current`, (await current()) === N[key] && (await nav.getByRole("link").count()) === 4, await current());
    const title = key === "home" ? C.site.name : `${N[key]} | ${C.site.name}`;
    check(`${route}: the page title is "${title}"`, (await page.title()) === title, await page.title());
    const main = page.locator("main");
    if (route === "/pc") check("/pc with no build: points to Choose Parts and the practice build, no scene", (await main.getByRole("link", { name: P.noBuildChoose, exact: true }).count()) === 1 && (await main.getByRole("link", { name: P.legacyBuild, exact: true }).count()) === 1 && (await page.locator("canvas").count()) === 0);
    await shot(`page-${key}`);
  }

  // ---- Navigation by the header, Back and Forward ----
  await page.goto(`${base}/`);
  await page.waitForSelector("h1");
  await press(navLink("parts"));
  await press(navLink("assembly"));
  await press(navLink("programming"));
  check("header links reach /parts, /pc and /programming in turn", path() === "/programming");
  await page.goBack(); await settle(900);
  check("Back returns to /pc", path() === "/pc");
  await page.goBack();
  // Waits for the page instead of a fixed pause: on the public site the planner can take longer than 900 ms to come back.
  const backToParts = await page.waitForFunction(() => location.pathname === "/parts" && !!document.querySelector("#planner-title"), null, { timeout: 10000 }).then(() => true, () => false);
  check("Back again returns to /parts with the planner", backToParts, `${path()}, planner headings: ${await page.locator("#planner-title").count()}`);
  await page.goForward(); await settle(900);
  check("Forward returns to /pc", path() === "/pc");

  // ---- Old links ----
  await page.goto(`${base}/#programming`);
  await page.waitForURL(/\/programming$/);
  check("an old /#programming link opens the Programming page", path() === "/programming");
  for (const route of ["/network", "/projects", "/pc?advanced=1"]) {
    await page.goto(`${base}${route}`);
    await page.waitForSelector("h1");
    check(`${route} still opens`, (await page.locator("h1").count()) > 0);
  }
  await page.goto(`${base}/pc?practice=1`);
  await page.waitForSelector("canvas");
  check("/pc?practice=1 opens the practice build's assembly", (await lab.count()) === 1 && (await page.locator("canvas").count()) === 1);

  // ---- Choose Parts: purpose, help, compatibility, storage add/remove, reload, language ----
  await press(navLink("parts"));
  await page.waitForSelector("#planner-title");
  await press(page.getByRole("radio", { name: new RegExp(`^${escape(P.purposes.gaming.name)}`) }));
  await press(page.getByRole("button", { name: P.helpMe, exact: true }));
  check("planner: a suggested build", (await plan())?.purpose === "gaming" && !!(await plan())?.parts.cpu);
  const add = (model) => pcard(model).getByRole("button", { name: new RegExp(`^(${escape(P.add)}|${escape(P.replace)}) `) });
  await press(page.getByRole("tab", { name: P.categories.ram, exact: true }));
  await press(add(/VENGEANCE LPX.*DDR4/));
  const warning = await page.locator("aside[aria-labelledby=build-title] [role=status] p").innerText();
  check("planner: DDR4 on the DDR5 board is explained and Start is disabled", /DDR4/.test(warning) && /DDR5/.test(warning) && await page.getByRole("button", { name: P.start, exact: true }).isDisabled(), warning);
  await press(add(/VENGEANCE RGB.*DDR5/));
  await press(page.getByRole("tab", { name: P.categories.storage, exact: true }));
  await press(add(/870 EVO/));
  check("planner: a second drive is added", (await plan()).parts.storage.includes("samsung-870-evo-1tb"));
  await press(pcard(/870 EVO/).getByRole("button", { name: new RegExp(`^${escape(P.removeFromBuild)} `) }));
  check("planner: its own Remove from my build takes it out", !(await plan()).parts.storage.includes("samsung-870-evo-1tb"));
  await press(add(/870 EVO/));
  const chosen = await plan();
  await page.reload();
  await page.waitForSelector("#planner-title");
  check("planner: the build survives a reload", JSON.stringify(await plan()) === JSON.stringify(chosen));
  const other = locale === "ar" ? "en" : "ar";
  await press(page.locator(`button.locale-switch[lang="${other}"]`));
  await page.waitForFunction((l) => document.documentElement.lang === l, other);
  await settle(1000);
  check("switching language on Choose Parts keeps the page and the build", path() === "/parts" && JSON.stringify(await plan()) === JSON.stringify(chosen));
  await press(page.locator(`button.locale-switch[lang="${locale}"]`));
  await page.waitForFunction((l) => document.documentElement.lang === l, locale);
  await settle(1000);

  // ---- Start Assembly: the exact build, then edits keep valid steps and drop invalid ones ----
  await press(page.getByRole("button", { name: P.start, exact: true }));
  await page.waitForURL(/\/pc$/);
  await page.waitForSelector("canvas");
  await settle(3500);
  check("Start assembly opens /pc with exactly the selected build", path() === "/pc" && JSON.stringify((await progress()).plan) === JSON.stringify(chosen));
  await install(/14600K/);
  await install(new RegExp(`^${escape(T.roles.ram)} ·`));
  await install(/990 PRO/);
  const before = await progress();
  check("three parts installed by one click each", before.groups?.length === 3, JSON.stringify(before.groups));
  // Unchanged plan: every step and grouped action stays.
  await press(lab.getByRole("button", { name: P.editBuild, exact: true }));
  await page.waitForURL(/\/parts$/);
  await page.waitForSelector("#planner-title");
  check("Edit my build returns to Choose Parts with the same build", JSON.stringify(await plan()) === JSON.stringify(chosen));
  await press(page.getByRole("button", { name: P.start, exact: true }));
  await page.waitForURL(/\/pc$/);
  await page.waitForSelector("canvas");
  await settle(2500);
  check("starting again unchanged keeps every step and grouped action", JSON.stringify((await progress()).history) === JSON.stringify(before.history) && JSON.stringify((await progress()).groups) === JSON.stringify(before.groups));
  // Removing the M.2 drive from the plan: its steps go, the CPU's and memory's stay (as whole actions).
  await press(lab.getByRole("button", { name: P.editBuild, exact: true }));
  await page.waitForSelector("#planner-title");
  await press(page.getByRole("tab", { name: P.categories.storage, exact: true }));
  await press(pcard(/990 PRO/).getByRole("button", { name: new RegExp(`^${escape(P.removeFromBuild)} `) }));
  await press(page.getByRole("button", { name: P.start, exact: true }));
  await page.waitForURL(/\/pc$/);
  await page.waitForSelector("canvas");
  await settle(2500);
  const after = await progress();
  const [g0, g1] = before.groups;
  const kept = before.history.slice(0, g1[1]);
  // The existing rebase keeps the board's own mechanism steps (its M.2 heatsink and latch are still valid board actions).
  check("a changed plan keeps the CPU and memory steps and drops the removed drive's own steps", JSON.stringify(after.history.slice(0, kept.length)) === JSON.stringify(kept) && after.history.slice(kept.length).every((s) => s.startsWith("mech:")) && !after.history.some((s) => /^(lower|seat):storage/.test(s)), JSON.stringify(after.history.slice(kept.length)));
  check("…the kept installations are still one action each, and the change is reported", JSON.stringify(after.groups) === JSON.stringify([g0, g1]) && (await page.getByRole("status").filter({ hasText: /\d/ }).count()) > 0);

  // ---- Programming: draft and language kept across pages, reloads and language; a real run ----
  await press(navLink("programming"));
  await page.waitForSelector("textarea");
  const select = page.getByRole("combobox", { name: L.learning.language });
  await select.selectOption("python");
  const editor = page.getByRole("textbox", { name: L.learning.editor });
  await editor.fill('print("vte draft kept")');
  await settle(400);
  await press(navLink("home"));
  await press(navLink("programming"));
  await page.waitForSelector("textarea");
  check("the Python draft and language survive leaving and returning", (await select.inputValue()) === "python" && (await editor.inputValue()) === 'print("vte draft kept")');
  await page.reload();
  await page.waitForSelector("textarea");
  check("…and a reload", (await select.inputValue()) === "python" && (await editor.inputValue()) === 'print("vte draft kept")');
  await select.selectOption("javascript");
  await editor.fill('console.log("vte run " + (6 * 7))');
  await press(page.getByRole("button", { name: new RegExp(`^${escape(L.learning.run)}`) }));
  await page.waitForFunction(() => /vte run 42/.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
  check("JavaScript runs in the browser and prints its output", /vte run 42/.test(await page.locator("body").innerText()));
  const cpp = await select.locator('option[value="cpp"]').innerText();
  check("C++ is labelled as not runnable here (no execution service on this server)", cpp.includes(L.learning.notOnThisSite), cpp);
  await select.selectOption("python");
  check("switching back keeps the Python draft", (await editor.inputValue()) === 'print("vte draft kept")');
  // An edit made just before leaving, with no pause, is kept.
  await editor.fill('print("typed then left at once")');
  await navLink("home").click();
  await page.waitForURL((u) => new URL(u).pathname === "/");
  await press(navLink("programming"));
  await page.waitForSelector("textarea");
  check("an edit made just before leaving (no pause) is kept", (await editor.inputValue()) === 'print("typed then left at once")');
  await press(page.locator(`button.locale-switch[lang="${other}"]`));
  await page.waitForFunction((l) => document.documentElement.lang === l, other);
  await settle(1000);
  check("switching language on Programming keeps the page, the language and the draft", path() === "/programming" && (await page.locator("#programming select").first().inputValue()) === "python" && (await page.locator("#programming textarea").inputValue()) === 'print("typed then left at once")');
  await press(page.locator(`button.locale-switch[lang="${locale}"]`));
  await page.waitForFunction((l) => document.documentElement.lang === l, locale);
  await settle(1000);
  // Every language Home says runs in the browser does run here.
  const runButton = page.getByRole("button", { name: new RegExp(`^${escape(L.learning.run)}`) });
  async function runs(track, code, expected, timeout = 30000) {
    await select.selectOption(track);
    await editor.fill(code);
    await press(runButton);
    return page.waitForFunction((re) => new RegExp(re).test(document.body.innerText), expected, { timeout }).then(() => true, () => false);
  }
  check("TypeScript runs in the browser and prints its output", await runs("typescript", 'const n: number = 6 * 7;\nconsole.log("vte ts " + n);', "vte ts 42"));
  check("Python runs in the browser (the site's own runtime) and prints its output", await runs("python", 'print("vte py", 6 * 7)', "vte py 42", 120000));
  await select.selectOption("html_css");
  await editor.fill('<h1 id="vte">vte html ok</h1>\n<script>console.log("vte page script " + 6 * 7);</script>');
  await press(runButton);
  let previewed = false;
  for (let i = 0; i < 20 && !previewed; i++) {
    for (const frame of page.frames()) if (await frame.evaluate(() => document.body?.innerText ?? "").then((s) => s.includes("vte html ok"), () => false)) previewed = true;
    if (!previewed) await settle(500);
  }
  check("HTML & CSS shows its page in the preview", previewed);
  check("…and the page's own script runs, its console output shown", await page.waitForFunction(() => /vte page script 42/.test(document.body.innerText), null, { timeout: 15000 }).then(() => true, () => false));
  // Languages that need a code runner say so, and cannot be run.
  for (const [track, name] of [["cpp", "C++"], ["java", "Java"], ["csharp", "C#"]]) {
    await select.selectOption(track);
    await settle(400);
    const status = await page.locator("#programming [role=status][data-status]").innerText();
    check(`${name}: labelled unavailable, Run disabled, and the reason shown (no execution service here)`, (await runButton.isDisabled()) && status === L.learning.serverTrackUnavailable.replace("{language}", name), status);
  }
  await select.selectOption("python");
  check("after trying every language the Python draft is the last one written, not an example", (await editor.inputValue()) === 'print("vte py", 6 * 7)');
  // Repeated visits: one editor each time, never a second one.
  const editors = [];
  for (let i = 0; i < 4; i++) {
    await press(navLink("home"));
    await press(navLink("programming"));
    await page.waitForSelector("textarea");
    editors.push(await page.locator("textarea").count());
  }
  check("four round trips: exactly one code editor each time", editors.every((n) => n === 1), editors.join());

  // ---- Repeated navigation: one canvas on PC Assembly, none elsewhere, no WebGL context pile-up ----
  const counts = [];
  for (let i = 0; i < 6; i++) {
    await press(navLink("assembly"));
    await page.waitForSelector("canvas");
    await settle(1200);
    counts.push(await page.locator("canvas").count());
    await press(navLink("parts"));
    await page.waitForSelector("#planner-title");
    counts.push(await page.locator("canvas").count());
  }
  check("six round trips: exactly one 3D canvas on /pc and none on /parts", counts.every((n, i) => n === (i % 2 === 0 ? 1 : 0)), counts.join());
  check("no WebGL context warnings", warnings.length === 0, warnings.slice(0, 2).join(" | "));

  // ---- Home's resume link leads where /pc will open ----
  const resumeLink = () => page.locator("#welcome").getByRole("link", { name: L.learning.home.resume, exact: true });
  await press(navLink("home"));
  check("Home offers to continue the planned build at /pc", (await resumeLink().getAttribute("href")) === "/pc");
  await page.goto(`${base}/pc?practice=1`);
  await page.waitForSelector("canvas");
  await settle(1500);
  await press(navLink("home"));
  check("after opening the empty practice build, Home offers no link that would open it as the build", (await resumeLink().count()) === 0 && (await page.locator("#welcome").getByRole("link", { name: L.learning.home.resumePractice, exact: true }).count()) === 0);
  await press(navLink("parts"));
  await page.waitForSelector("#planner-title");
  await press(navLink("home"));
  await press(resumeLink());
  await page.waitForSelector("canvas");
  await settle(1500);
  check("…and once back on Choose Parts, the link opens the planned build", path() === "/pc" && (await page.evaluate(() => JSON.parse(localStorage.getItem("ytl_pc_plan_v1")).phase)) === "assemble");

  // ---- Script weight per page (fresh context each, decoded bytes) and whether the 3D engine loads ----
  for (const route of ["/", "/parts", "/programming", "/pc?practice=1"]) {
    const fresh = await browser.newContext({ viewport: { width, height: 1000 } });
    await fresh.addCookies([{ name: "ytl_locale", value: locale, url: base }]);
    const p = await fresh.newPage();
    let bytes = 0, three = false;
    p.on("response", async (r) => { if (/\.js(\?|$)/.test(r.url())) { try { const b = await r.body(); bytes += b.length; if (b.includes("THREE.WebGLRenderer")) three = true; } catch {} } });
    await p.goto(`${base}${route}`, { waitUntil: "networkidle" });
    await p.waitForTimeout(1500);
    console.log(`MEASURE ${route}: ${(bytes / 1024).toFixed(0)} KiB of scripts, 3D engine loaded: ${three}`);
    if (route.startsWith("/pc")) { await p.waitForSelector("canvas"); check(`${route}: the 3D engine loads on the assembly page`, three); }
    else check(`${route} does not load the 3D engine`, !three);
    await fresh.close();
  }
} catch (e) {
  check("run completed without an exception", false, String(e));
} finally {
  check("no uncaught page errors", errors.length === 0, errors.join(" | "));
  check("no missing site files (/_next, /assets)", missing.length === 0, missing.slice(0, 5).join(" | "));
  console.log(`${passed} passed, ${failed} failed`);
  await browser.close();
}
