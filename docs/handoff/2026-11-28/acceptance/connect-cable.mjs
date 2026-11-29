// "Connect selected cable" through real browser input: blocked before the parts with nothing changed, one press per
// lead (one grouped action, the lead still selected, camera still), a double press done once, one Undo taking back only
// that lead, an end plugged by hand completed by the button, the existing step-by-step plugging, reload.
// Usage: node connect-cable.mjs [en|ar] [width] [base URL]
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const locale = process.argv[2] ?? "en", width = Number(process.argv[3] ?? 1440);
const base = process.argv[4] ?? "http://127.0.0.1:3031";
const T = JSON.parse(readFileSync(new URL(`../../../../apps/web/messages/${locale}/labs.json`, import.meta.url))).simplePc;
const P = T.planner, H = T.hands, A = T.action;
const artifacts = process.env.VTE_SHOTS ?? "/private/tmp/vte-connect-cable";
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
page.on("response", (r) => { const u = new URL(r.url()); if (u.origin === new URL(base).origin && /^\/(_next|assets)\//.test(u.pathname) && r.status() >= 400) missing.push(`${r.status()} ${u.pathname}`); });
const press = async (l) => { await l.scrollIntoViewIfNeeded(); await l.click(); await page.waitForTimeout(700); };
const snapshot = () => page.evaluate(() => JSON.parse(localStorage.getItem("ytl_pc_plan_progress_v1") ?? "null"));
const state = () => page.evaluate(() => window.__ytlSimplePc());
const camera = () => page.evaluate(() => JSON.stringify(window.__ytlCamera?.() ?? null));
const lab = page.locator("section[aria-labelledby='simple-pc-title']");
const card = lab.locator("[class*=actionCard]");
const connectButton = card.getByRole("button", { name: A.connect, exact: true });
const tab = (name) => lab.getByRole("button", { name: new RegExp(`^${escape(name)} `) });
const leadButton = (i) => lab.getByRole("group", { name: T.cablesLabel, exact: true }).getByRole("button").nth(i);
const tile = (name) => lab.getByRole("group", { name: T.partsLabel, exact: true }).getByRole("button").filter({ hasText: name }).first();
async function selectLead(i) {
  if ((await tab(T.cablesTab).getAttribute("aria-pressed")) !== "true") await press(tab(T.cablesTab));
  if ((await leadButton(i).getAttribute("aria-pressed")) !== "true") await press(leadButton(i));
  return (await state()).selection.key;
}

try {
  await page.goto(`${base}/parts`);
  await page.waitForSelector("#planner-title");
  await press(page.getByRole("radio", { name: new RegExp(`^${escape(P.purposes.gaming.name)}`) }));
  await press(page.getByRole("button", { name: P.helpMe, exact: true }));
  await press(page.getByRole("button", { name: P.start, exact: true }));
  await page.waitForSelector("canvas");
  await page.waitForTimeout(3500);

  // Before any part: the button explains, nothing changes.
  const lead0 = await selectLead(0);
  const empty = JSON.stringify((await snapshot())?.history ?? []);
  check("the button appears on the card when a lead is selected", await connectButton.isVisible());
  await press(connectButton);
  check("before its parts are in: refused with the usual robot line, nothing saved", JSON.stringify((await snapshot())?.history ?? []) === empty && (await state()).lines.includes("blocked.cableParts"), JSON.stringify((await state()).lines));

  // Every part by one click (the existing button).
  await press(tab(T.partsTab));
  for (const name of [/14600K/, new RegExp(`^${escape(T.roles.ram)} ·`), new RegExp(`^${escape(T.roles.ram)} 2 ·`), /990 PRO/, /Freezer 36/, /TUF GAMING/, /RM\d+/, /RTX 5060/, /P12 PWM/]) {
    if ((await tile(name).getAttribute("aria-pressed")) !== "true") await press(tile(name));
    await press(card.locator("[class*=installButton]").first());
  }
  check("one-click part installation still installs every part", (await state()).placed.length >= 9, JSON.stringify((await state()).placed));

  // The closed side panel guard: refused with its usual line, nothing saved; then the panel is opened again.
  await press(lab.getByRole("button", { name: T.ready.do.panel.closed, exact: true }));
  await selectLead(0);
  const shut = JSON.stringify((await snapshot()).history);
  await press(connectButton);
  check("side panel closed: refused (the usual 'open it first' line), nothing saved", JSON.stringify((await snapshot()).history) === shut && (await state()).lines.includes("hands.caseShut"), JSON.stringify((await state()).lines));
  await press(lab.getByRole("button", { name: T.ready.do.panel.open, exact: true }));

  // One press connects the lead completely: one group, still selected, camera still.
  const key0 = await selectLead(0);
  const [before, cam] = [await snapshot(), await camera()];
  await press(connectButton);
  const after = await snapshot();
  check(`${key0}: one press connects it completely`, (await state()).connected.includes(key0), JSON.stringify((await state()).connected));
  check(`${key0}: its ends are saved as one action`, after.history.length === before.history.length + 2 && (after.groups?.length ?? 0) === (before.groups?.length ?? 0) + 1);
  check(`${key0}: the lead stays selected, the camera does not move, the robot confirms`, (await state()).selection?.key === key0 && (await camera()) === cam && (await state()).lines.some((l) => l.startsWith("connected.")), JSON.stringify((await state()).lines));
  check(`${key0}: the button is disabled once it is connected`, await connectButton.isDisabled());

  // A double press connects the next lead once.
  const key1 = await selectLead(1);
  const beforeDouble = await snapshot();
  await connectButton.dblclick();
  await page.waitForTimeout(1000);
  const afterDouble = await snapshot();
  const added = afterDouble.history.slice(beforeDouble.history.length);
  check(`${key1}: a double press connects it once (one action, one plug per end)`, (await state()).connected.includes(key1) && (afterDouble.groups?.length ?? 0) === (beforeDouble.groups?.length ?? 0) + 1 && added.length === 2 && added.every((st) => st.startsWith(`plug:${key1}:`)) && new Set(added).size === 2, added.join());

  // One Undo takes back only that lead.
  await press(card.getByRole("button", { name: T.undo, exact: true }));
  const undone = await snapshot();
  check(`one Undo takes back only ${key1}`, JSON.stringify(undone.history) === JSON.stringify(beforeDouble.history) && !(await state()).connected.includes(key1) && (await state()).connected.includes(key0));
  check(`after that Undo the robot says the whole lead came out, and ${key1} stays selected`, (await state()).lines.includes("undo.cable") && (await state()).selection?.key === key1, JSON.stringify([(await state()).lines, (await state()).selection]));

  // The existing step-by-step plugging still works, and the button completes an end plugged by hand.
  await selectLead(1);
  const panel = lab.locator("[class*=cableDetail]");
  if (!(await panel.isVisible())) await press(card.getByRole("button", { name: T.toolbar.moreCable, exact: true }));
  await press(panel.getByRole("radio").filter({ hasNotText: H.positionTag.taken }).first());
  await press(panel.getByRole("button", { name: H.turnPlug, exact: true }));
  const n = (await snapshot()).history.length;
  await press(panel.getByRole("button", { name: H.plugIn, exact: true }));
  check("the existing controls still plug one end per press", (await snapshot()).history.length === n + 1 && !(await state()).connected.includes(key1));
  await press(connectButton);
  check("the button completes the end left loose: one more step, the lead connected", (await snapshot()).history.length === n + 2 && (await state()).connected.includes(key1));

  // Reload keeps the connected leads and the grouped action.
  const beforeReload = await snapshot();
  await page.reload();
  await page.waitForSelector("canvas");
  await page.waitForTimeout(3500);
  const reloaded = await snapshot();
  check("reload keeps the connections and the grouping", JSON.stringify(reloaded.history) === JSON.stringify(beforeReload.history) && JSON.stringify(reloaded.groups) === JSON.stringify(beforeReload.groups) && (await state()).connected.includes(key0) && (await state()).connected.includes(key1));
  await selectLead(2);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: join(artifacts, `connect-${locale}-${width}.png`) });
} catch (e) {
  check("run completed without an exception", false, String(e));
} finally {
  check("no uncaught page errors", errors.length === 0, errors.join(" | "));
  check("no missing site files (/_next, /assets)", missing.length === 0, missing.slice(0, 5).join(" | "));
  console.log(`${passed} passed, ${failed} failed`);
  await browser.close();
}
