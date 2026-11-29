// A shared cable end through real browser input: a planned build with two SATA drives (their power leads share one
// physical end at the power supply). Connecting the first lead, then the second plugs only the second lead's own end;
// one Undo takes back only that end, and the first lead stays connected. Reload keeps it.
// Usage: node shared-end.mjs [en|ar] [width] [base URL]
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const locale = process.argv[2] ?? "en", width = Number(process.argv[3] ?? 1440);
const base = process.argv[4] ?? "http://127.0.0.1:3031";
const T = JSON.parse(readFileSync(new URL(`../../../../apps/web/messages/${locale}/labs.json`, import.meta.url))).simplePc;
const P = T.planner, A = T.action;
const artifacts = process.env.VTE_SHOTS ?? "/private/tmp/vte-shared-end";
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
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
const press = async (l) => { await l.scrollIntoViewIfNeeded(); await l.click(); await page.waitForTimeout(700); };
const snapshot = () => page.evaluate(() => JSON.parse(localStorage.getItem("ytl_pc_plan_progress_v1") ?? "null"));
const state = () => page.evaluate(() => window.__ytlSimplePc());
const lab = page.locator("section[aria-labelledby='simple-pc-title']");
const card = lab.locator("[class*=actionCard]");
const tab = (name) => lab.getByRole("button", { name: new RegExp(`^${escape(name)} `) });
const tiles = () => lab.getByRole("group", { name: T.partsLabel, exact: true }).getByRole("button");
const leads = () => lab.getByRole("group", { name: T.cablesLabel, exact: true }).getByRole("button");
const pcard = (model) => page.locator("#planner-catalog article").filter({ has: page.getByRole("heading", { name: model }) }).first();
async function selectLead(key) {
  if ((await tab(T.cablesTab).getAttribute("aria-pressed")) !== "true") await press(tab(T.cablesTab));
  for (let i = 0; i < (await leads().count()); i++) {
    if ((await leads().nth(i).getAttribute("aria-pressed")) !== "true") await press(leads().nth(i));
    if ((await state()).selection?.key === key) return true;
  }
  return false;
}

try {
  await page.goto(`${base}/parts`);
  await page.waitForSelector("#planner-title");
  await press(page.getByRole("radio", { name: new RegExp(`^${escape(P.purposes.gaming.name)}`) }));
  await press(page.getByRole("button", { name: P.helpMe, exact: true }));
  await press(page.getByRole("tab", { name: P.categories.storage, exact: true }));
  for (const model of [/BarraCuda/i, /870 EVO/]) await press(pcard(model).getByRole("button", { name: new RegExp(`^${escape(P.add)} `) }));
  const storage = await page.evaluate(() => JSON.parse(localStorage.getItem("ytl_pc_plan_v1")).build.parts.storage);
  check("planner: a build with two SATA drives", storage.length === 3, JSON.stringify(storage));
  await press(page.getByRole("button", { name: P.start, exact: true }));
  await page.waitForSelector("canvas");
  await page.waitForTimeout(3500);

  // Every part in by one click each (several passes, so the order the rules need is found).
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < (await tiles().count()); i++) {
      await press(tiles().nth(i));
      const install = card.locator("[class*=installButton]").first();
      if (await install.isEnabled()) await press(install);
    }
  }
  const all = (await state()).placed.length;
  check("every part installed by one click each", all >= 11, String(all));

  check("the first SATA power lead is in the list", await selectLead("sataPower1"));
  const before = await snapshot();
  await press(card.getByRole("button", { name: A.connect, exact: true }));
  const first = await snapshot();
  check("sataPower1: one press connects it as one action", (await state()).connected.includes("sataPower1") && first.groups.length === before.groups.length + 1, JSON.stringify((await state()).connected));

  check("the second SATA power lead is in the list", await selectLead("sataPower2"));
  await press(card.getByRole("button", { name: A.connect, exact: true }));
  const second = await snapshot();
  const added = second.history.slice(first.history.length);
  check("sataPower2: only its own end is plugged (the shared end stays as it was, not doubled)", added.length === 1 && added[0].startsWith("plug:sataPower2:") && (await state()).connected.includes("sataPower2"), added.join());
  check("…and sataPower1 is still connected", (await state()).connected.includes("sataPower1"));

  await press(card.getByRole("button", { name: T.undo, exact: true }));
  const undone = await snapshot();
  check("one Undo takes back only sataPower2's end; sataPower1 stays connected", JSON.stringify(undone.history) === JSON.stringify(first.history) && !(await state()).connected.includes("sataPower2") && (await state()).connected.includes("sataPower1"));

  await page.reload();
  await page.waitForSelector("canvas");
  await page.waitForTimeout(3500);
  check("reload keeps sataPower1 connected and the history", (await state()).connected.includes("sataPower1") && JSON.stringify((await snapshot()).history) === JSON.stringify(first.history));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: join(artifacts, `shared-end-${locale}-${width}.png`) });
} catch (e) {
  check("run completed without an exception", false, String(e));
} finally {
  check("no uncaught page errors", errors.length === 0, errors.join(" | "));
  console.log(`${passed} passed, ${failed} failed`);
  await browser.close();
}
