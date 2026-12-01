# Project handoff — Virtual Training Environment (VTE), 2026-11-20

Current site brand: **بيئة التدريب الافتراضية (VTE)** in Arabic and
**Virtual Training Environment (VTE)** in English. Older references below use the former name.
The repository and hosting identifiers remain `talal-claude`; saved-data keys are unchanged.

## Released to production — Welcome page, 2026-12-01 (Claude, owner-approved)

**Merge and deployment.**
- The owner approved merging PR #15 and publishing it.
- PR #15 was merged with `--merge --match-head-commit 1a2f4b0…` into **`main` = `7528c5d8182e883e8648cc674e26b26c300db969`**.
  - Its tree is identical to the tested head `1a2f4b0`.
  - The first merge call failed with a GitHub GraphQL error and changed nothing; the identical retry merged.
- The Vercel status on `7528c5d` was success, deployment `9WJHt2TGgNeBGJqqyVj6n4DXJEGm`. The dashboard was not opened.
- Login-free proof that production switched: `/home` went from 404 to 200, and `/` serves the welcome page.
- The Netlify legacy host was not verified.

**Live checks on `https://talal-claude.vercel.app`.** Fresh Playwright contexts, no login, real UI input, desktop 1440.

| Script | EN | AR |
|---|---|---|
| welcome | 33/0 | 33/0 |
| four-pages | 62/0 | 62/0 |
| connect-cable | 16/0 | 16/0 |
| shared-end | 10/0 | 10/0 |
| one-click | 203/0 | — |
| planner-start | 11/0 | — |

- **Total: 456 passed, 0 failed.**
- **One harness fault, rerun and passed.** The first `planner-start` run timed out waiting for `/parts` to load, before any check ran.
  - `/parts` answered 200 in 0.9–2.0 s right after, and the rerun passed.
  - The failed log is in `harness-failed/`.
- Live script weights: welcome `/` 799 KiB, Home `/home` 803 KiB, no 3D engine on either.
- Evidence and full-page welcome screenshots: `docs/handoff/2026-12-01/evidence/production-7528c5d/`.

**Limits.**
- Desktop only.
- The AR `one-click` run was not repeated live, because the change does not touch assembly; it passed on the local final build.
- This record is a documentation-only follow-up.

## Welcome page before the app — Claude, 2026-12-01 (PR #15, merged as `7528c5d`, see above)

The owner asked for an introduction shown every time "/" is opened (decision 26).

**Routes.**

| Route | Page |
|---|---|
| `/` | **Welcome page** (new) |
| `/home` | Home (it was at `/`) |
| `/parts` | Choose Parts |
| `/pc` | PC Assembly |
| `/programming` | Programming |

- Secondary routes are unchanged: `/network`, `/projects`, `/pc?practice=1`, `/pc?advanced=1`.

**Behaviour.**
- **The page.** "/" is a normal page on every visit, also with saved work: no popup, no timer, no skip.
- **Entering.**
  - "Enter Website" / "ادخل الموقع" sits near the top; it is visible without scrolling in a window only 700 px tall.
  - A second Enter button follows the explanation; both open `/home`.
- **The header.**
  - Its Home link now points to `/home`.
  - The VTE name leads to the welcome page, where no header page is marked current.
- **Direct links and old links.**
  - Direct section links never pass through the welcome page.
  - The not-found and error pages' "Back to the home page" open `/home`.
  - Old `/#programming` and `/#pc-builder` links are forwarded by the welcome page.
- **Language** uses the existing cookie, so a switch on the welcome page carries into Home.
- **Saved work.** Keys and formats are unchanged.
- **Help hints.** The robot's Home hints now follow Home to `/home`.

**Content (EN/AR).** The page covers:
- what VTE is and that it is for beginners;
- the PC journey (Choose compatible parts → Assemble the PC → Connect cables and test, each with one line of explanation);
- the programming tools:
  - HTML & CSS, JavaScript, TypeScript and Python run in the browser;
  - four example levels, Guide me / On my own;
  - local drafts and the helper;
- how to start.

C++, Java and C# are described as not runnable here whenever the server has no execution service. The page reads the same setting
as the Programming page.

**Files.**
- `app/page.tsx` renders `IntroPage`, a server component that loads no lab.
- `app/home/page.tsx` renders the existing `LearningHome`, with its old `#programming` forward moved to `OldAnchorForward`.
- Also changed: `NavLinks.tsx`, `not-found.tsx`, `error.tsx`, `shell-hints.ts` (and its test), a few intro styles in
  `learning.module.css`, and `learning.welcome` in both `labs.json` files.
- In Arabic, "C++" and "C#" are wrapped in left-to-right isolates so they read correctly.

**Local verification, final build `Op2NpQLdvGhvtGRRFOIO7`** (local production server, real browser input, software GL, desktop).
- Gates passed: type-check, messages, `git diff --check`, build. Vitest: 90 files, 1167 passed, 21 skipped.

| Script | Result |
|---|---|
| `welcome.mjs` (new) | EN 33/0, AR 33/0 |
| `four-pages.mjs` (Home checks now at `/home`) | EN 62/0, AR 62/0 |
| shared-end | EN 10/0, AR 10/0 |
| connect-cable | EN 16/0, AR 16/0 |
| one-click | EN 1440 203/0, AR 1440 203/0, EN 430 200/0 |
| planner-start | EN 11/0 |

- **Total: 859 passed, 0 failed.**
- `welcome.mjs` covers:
  - the page's content, title, language and direction;
  - Enter visible at 1000 and 700 px;
  - no canvas or editor, and no redirect after 3 s;
  - Enter → `/home`, Back, Forward, refresh, and the header name link;
  - a returning visitor with a planned build, an installed part and a draft still getting the page, and Home's Continue
    assembly;
  - storage unchanged by the welcome page and Home;
  - language switched on the welcome page kept into Home;
  - direct `/parts`, `/pc`, `/programming`, `/pc?practice=1`, `/network` and `/projects`;
  - the old anchors and the not-found home link;
  - build, progress, Undo groups and draft intact after every section;
  - no 3D engine, no page errors and no missing files.
- Script weight (fresh context):
  - Welcome `/`: 799 KiB
  - Home `/home`: 803 KiB
  - `/parts`: 1041 KiB
  - `/programming`: 897 KiB
  - `/pc?practice=1`: 2496 KiB
- Two harness faults in the first `welcome.mjs` draft were fixed before the final build:
  - the header was found by its English name after switching to Arabic;
  - a whole-storage comparison counted the "last screen" record the sections write.
- Evidence: `docs/handoff/2026-12-01/evidence/build-Op2NpQLdvGhvtGRRFOIO7/`. Full-page welcome screenshots: `welcome-full-*`.

**Limits.**
- Desktop only.
- The protected Vercel and Netlify PR previews are not opened by Claude.
- Not merged or published: this needs the owner's approval.

## Released to production — final review fixes, 2026-11-30 (Claude, owner-approved)

**Merge and deployment.**
- PR #13 was merged with `--merge --match-head-commit 6f8112b…` into **`main` = `a0a1fa025edad94d78daa415aaa0b587ddffa0d8`**.
- Its tree is identical to the tested head `6f8112b`, and all PR checks passed.
- The Vercel status on `a0a1fa0` was success, deployment `Hui3qyg8RPVGCtyoCxNbPvsYCH2T`. The Vercel dashboard was not opened.
- Login-free proof that production switched: `/pc` changed its title from "Build a PC" to "PC Assembly" / "تركيب الكمبيوتر".
- The Netlify legacy host was not verified.

**Live checks on `https://talal-claude.vercel.app`.** Fresh Playwright contexts, no login, real UI input, software GL, desktop 1440.

| Script | EN | AR |
|---|---|---|
| four-pages | 61/0 | 61/0 |
| shared-end | 10/0 | 10/0 |
| connect-cable | 16/0 | 16/0 |
| one-click | 203/0 | 203/0 |
| planner-start | 11/0 | — |

- **Total: 591 passed, 0 failed.** The live runs confirm:
  - **Programming:** JavaScript, TypeScript and Python run; HTML & CSS previews and shows its page script's output; C++, Java and C#
    are shown as unavailable; drafts are kept.
  - **Assembly:** the 3D scene renders (screenshot `page-assembly-build-*`).
- **One harness fault, rerun and passed.** The first AR `four-pages` run failed "Back again returns to /parts" after a fixed
  900 ms pause.
  - Six repeated live probes found the planner back within 10 ms of navigation every time.
  - The check now waits for the page (up to 10 s) and reports what it saw.
  - The failed log is in `harness-failed/`.
- Live script weights:
  - Home: 803 KiB
  - `/parts`: 1042 KiB
  - `/programming`: 898 KiB
  - `/pc?practice=1`: 2494 KiB (the only page that loads the 3D engine)
- Evidence: `docs/handoff/2026-11-30/evidence/production-a0a1fa0/`.

**Limits.**
- Desktop only: no physical phone or tablet, and the Netlify legacy host is not checked (neither is required for this release).
- C++, Java and C# need an execution service that this site does not have.
- This record is a documentation-only follow-up. Its deployment changes no product source.

## Final review of the four-page release — Claude, 2026-11-30 (branch `review/four-pages-final`, from `main` `891eb23`)

The redesign was already merged (`647280c`) and served by production. This review compared every requested area with the
existing acceptance scripts, added checks for the gaps, and fixed two confirmed defects.

**Fixed.**
1. **PC Assembly page title.** It said "Build a PC" / "ركّب كمبيوتر" instead of the header's "PC Assembly" / "تركيب الكمبيوتر".
   - `app/pc/page.tsx` now uses `nav.assembly`.
   - `?advanced=1` keeps the detailed workspace's own title.
2. **HTML & CSS preview script (existed before the redesign, since `2b822ec`).**
   - In the preview bootstrap template, `\"...\"` was emitted as bare `"`, so the whole bootstrap failed to parse.
   - The learner's page still showed, but its console output never appeared, and every preview raised an uncaught
     `SyntaxError: missing ) after argument list`. This was reproduced on production `891eb23`.
   - Fixed with single quotes in `lib/runtime/sandbox-sources.ts`.
   - The new `sandbox-sources.test.ts` parses every generated sandbox script; it fails on the old line.

**Reviewed, no defect.**
- **Programming execution.** C++, Java and C# have been unavailable on this site since `2dfffb5`: production has no
  `SESSION_SECRET`, so there is no execution service. The redesign passes the same `runnerConfigured` as the old Home, so this
  is not a regression. They are labelled "not available on this site", Run is disabled, and the reason is shown; this is now checked
  per language. Nothing was added to make them run.
- **Drafts.** Saved on every change (no delay), so an edit made just before leaving is kept. The checks cover this plus language
  switching and reloads. The lab has one file per language; there are no multi-file projects in it. `/projects` is the separate
  saved-projects page and is unchanged.
- **The old Home's `aiConfigured`** was unused, so not passing it on is not a loss.
- **Route hints.** Only `/` has page-level hints, as before for `/pc`.

**New checks.**
- `four-pages.mjs` now also covers:
  - page titles per route in EN and AR;
  - an immediate leave after typing;
  - language switching on Programming;
  - TypeScript and Python runs, and HTML & CSS preview with its own script output;
  - C++, Java and C# shown as unavailable;
  - one editor after four round trips.
- New `shared-end.mjs`: a planned build with two SATA drives. Connecting both power leads plugs the shared physical end once.
  One Undo takes back only the second lead's own end, the first stays connected, and reload keeps it.

**Local final candidate, build `3sEp2fifu9FYDKVKXHyLY`** (local production server, real browser input, software GL).

| Script | Result |
|---|---|
| four-pages | EN 61/0, AR 61/0 |
| shared-end | EN 10/0, AR 10/0 |
| connect-cable | EN 16/0, AR 16/0 |
| one-click | EN 1440 203/0, AR 1440 203/0, EN 430 200/0 |
| planner-start | EN 11/0 |

- **Total: 791 passed, 0 failed.**
- Gates passed: type-check, messages, `git diff --check`, build. Vitest 1167 passed, 21 skipped, in two consecutive full runs.
- An earlier full Vitest run had one failure. Its name was not captured; it ran while the production checks were loading the machine,
  and it did not repeat.
- Six script runs stalled while the machine went into maintenance sleep on battery; clicks timed out after 15–20 minutes per run.
  - The logs are kept in `harness-failed/` and are not product failures.
  - All six were rerun with the machine kept awake and passed.
- Evidence: `docs/handoff/2026-11-29/evidence/build-3sEp2fifu9FYDKVKXHyLY/`.

**Production before these fixes (`891eb23`)**, for comparison:
- one-click EN/AR 203/0, connect-cable EN/AR 16/0, planner-start 11/0;
- `docs/handoff/2026-11-29/evidence/production-891eb23/`.

## Released to production — Four main pages and a calmer dark design, 2026-11-29 (Claude, owner-approved)

The owner approved merging PR #11 and publishing it. **PR #11 was merged** with `--merge --match-head-commit 3830ed7…` into
**`main` = `647280c89d5eb0a9fe2bc3dd48614763e2def3d8`**. Its tree is identical to the reviewed head `3830ed7`, and all PR checks passed.

**Production deployment.**
- The Vercel status on `647280c` was success, deployment `Buhnwj8EDDPB63Z58qhu5x2pgMED`. The Vercel dashboard was not opened.
- Login-free proof that `https://talal-claude.vercel.app` switched: `/parts` returned 404 before the merge and 200 after it.
- The Netlify legacy second host was not verified.

**Live checks on the public site.** Fresh Playwright contexts, no Vercel login, real UI input, software GL, desktop 1440.

| Script | EN | AR |
|---|---|---|
| `four-pages.mjs` | 46/0 | 46/0 |
| `connect-cable.mjs` | 16/0 | 16/0 |
| `planner-start.mjs` | 11/0 | — |

- **Total: 135 passed, 0 failed.**
- Live script weights:
  - Home: 803 KiB
  - `/parts`: 1042 KiB
  - `/programming`: 898 KiB
  - `/pc?practice=1`: 2494 KiB (the only page that loads the 3D engine)
- Logs and screenshots: `docs/handoff/2026-11-29/evidence/production-647280c/`.

**Limits.**
- No phone or physical-device check.
- The execution service (C++/Java/C#) is not configured.
- This documentation update follows in its own PR.

## Four main pages and a calmer dark design — Claude, 2026-11-29 (PR #11, merged as `647280c`, see above)

Presentation and navigation only. Unchanged: assembly rules, cable compatibility, simulation, programming capabilities, APIs,
authentication, environment configuration, and every saved-data key and format.

**Routes.**

| Route | Page |
|---|---|
| `/` | Home |
| `/parts` | Choose Parts |
| `/pc` | PC Assembly |
| `/programming` | Programming |

- **Secondary pages, unchanged and linked from Home:** `/network`, `/projects`, `/pc?practice=1` (practice build), and
  `/pc?advanced=1` (the detailed workspace for old saved builds).
- **Old links:**
  - `/#programming` now opens `/programming`.
  - `/pc` opens the assembly of the saved build.
  - A learner last in the practice build returns to it, as before.
  - With no build, `/pc` shows a card pointing to Choose Parts and the practice build. It never overwrites anything.

**What changed.**
- One shared header on every page: the VTE name, Home / Choose Parts / PC Assembly / Programming (`aria-current` on the active one),
  Settings and the language switch.
- **Home** is rebuilt. It has:
  - a short intro and two actions: Choose Parts (tutor target `home:ui:lab-pc` kept) and Programming;
  - Continue assembly (or Continue practice build) when saved progress exists, read from storage without loading the planner. The
    link matches what `/pc` will open: after the practice build was last used, only a practice build with steps is offered;
  - two path cards, the first with the journey Choose compatible parts → Assemble → Connect and test;
  - an "Also here" row: practice build, Networks lab, My projects.
- The Home hints of the help robot were rewritten for the new structure.
- **Choose Parts** is the existing `BuildPlanner` on its own page. Start Assembly uses the existing progress rebasing, then opens `/pc`;
  a "steps kept / undone" notice is passed for one view through `sessionStorage`, which is not saved progress.
- **PC Assembly** is the existing `SimplePcLab`. Edit my build opens `/parts`.
- **Programming** is the existing `ProgrammingLab`, unchanged except that its old home numbering label is removed. Drafts and the
  selected language stay in `CODE_SAVE_KEY`; Learn / On my own stays on the page.
- The Home entry cards "Help me start / Start on my own" were removed. They only chose that same Learn / On my own mode, which remains
  on the Programming page.
- `PcBuilder.tsx` is split into `PartsPlanner` and `PcAssembly`, reusing the same code. The storage key names moved to
  `pc/storage-keys.ts`; their values are unchanged.
- **Dark theme:** deep blue-gray page (`--bg #0e131a`), slightly lighter panels, softer light text (`--text #e8edf3`), the same
  restrained cyan accent, and a calmer header. A smaller home title, and a centred empty-state card on PC Assembly.

**Loading.**
- Home, Choose Parts and Programming do not load the 3D engine; only PC Assembly does.
- Leaving PC Assembly unmounts its scene: across six round trips there was exactly one canvas on `/pc`, none on `/parts`, and no WebGL
  context warnings.
- Scripts per page (decoded, fresh context, desktop), local final build compared with today's production:

| Page | This build | Production today |
|---|---:|---:|
| Home `/` | 803 KiB | 901 KiB (which still held the programming section) |
| `/parts` | 1041 KiB | — (the old `/pc` planner: 1241 KiB) |
| `/programming` | 897 KiB | — |
| `/pc?practice=1` | 2493 KiB | 2491 KiB |

**Final build `ewksmfFR-EvybKOxnETzk`** (after review). It fixes Home's resume link. Before the fix, after the empty practice build
was opened, the link said "Continue assembly" but `/pc` reopened the practice build. `four-pages.mjs` gained three checks for this.
- Gates passed: type-check, messages, `git diff --check`, build. Vitest: 89 files, 1163 passed, 21 skipped.
- `four-pages.mjs`: **EN 1440 46/0, AR 1440 46/0**. Script weights are unchanged from the table above.
- `planner-start.mjs`: **EN 1440 11/0**.
- `one-click.mjs` and `connect-cable.mjs` were not rerun, because the change touches only Home.
- Evidence: `docs/handoff/2026-11-29/evidence/build-ewksmfFR-EvybKOxnETzk/`, including a screenshot of PC Assembly with a real build
  (`page-assembly-build-*`).

**Verification on the previous build `PBQjy2V5A73sVQm66SniN`** (local production build, real browser input, software GL).
- Gates passed: type-check, messages, `git diff --check`, build. Vitest: 89 files, 1163 passed, 21 skipped.
- `four-pages.mjs`: **EN 1440 43/0, AR 1440 43/0**. It covers:
  - direct entry and the active link on all four pages;
  - header navigation, Back and Forward;
  - `/#programming`, `/network`, `/projects`, `/pc?advanced=1`, `/pc?practice=1`;
  - planner purpose, help, the DDR4/DDR5 warning, storage add/remove, reload, and language switching keeping the build;
  - Start Assembly with exactly that build;
  - an unchanged edit keeping every step and group;
  - removing a drive dropping its steps but keeping the CPU and memory installations as whole actions (the board's own heatsink and
    latch steps stay, per the existing rebase), with the change reported;
  - Programming: a Python draft and language kept across pages and a reload; JavaScript run, printing its output; C++ labelled
    unavailable (no execution service);
  - repeated navigation, script weight, no page errors and no missing files.
- `one-click.mjs`: **EN 1440 203/0, AR 1440 203/0, EN 430 200/0** (430 is Chromium touch emulation). It covers one click per part,
  refusals, place choice, Undo, reload, older saves, removal, a lead, RGB, camera, the left sidebar, language switching, the practice
  liquid cooler, and plan edits.
- `connect-cable.mjs`: **EN 1440 16/0, AR 1440 16/0**.
- `planner-start.mjs`: **EN 1440 11/0**.
- **Total: 735 passed, 0 failed.** Evidence: `docs/handoff/2026-11-29/evidence/build-PBQjy2V5A73sVQm66SniN/`.
- Harness faults on the earlier build `snLEoZS7…` are kept in the evidence folder's `harness-failed/` (the file is named after that build):
  - the empty-state link counted together with the header link of the same name;
  - a removed drive's board steps expected to go.
- **Earlier build `3HM-DK1Y…`:** its run was stopped when the baseline showed Home loading the planner (1046 KiB). Fixed before the
  final build.

**Limits / not verified.**
- Desktop-first: one phone-width run only, no physical device.
- The execution service (C++/Java/C#) is not configured here, so server execution is not tested.
- `/network`, `/projects` and `/pc?advanced=1` were only checked to open.
- Message keys that only the old Home used are kept, not deleted.
- **PR previews:** for `0269920`, the Vercel and Netlify previews built successfully, but both are protected and were not opened.
  - Vercel: `https://talal-claude-git-feat-four-pages-talal705.vercel.app` redirects to the Vercel login.
  - Netlify: `deploy-preview-11--brilliant-cactus-e9ce5b.netlify.app` returns 401.
  - All checks above ran on local production builds of the same source.
- The help robot's route hints know only `/` (as before for `/pc`). `/parts` and `/programming` get no page-level hint topic; the
  labs still provide their own help.
- Not merged or published.

## Released to production — "Connect selected cable", 2026-11-28 (Claude, owner-approved)

The owner approved merging PR #9 and publishing it. **PR #9 was merged** with `--merge --match-head-commit cd8fab2…` into **`main` =
`af86403a9027c0104cd8d254b9c9e2f9477e454d`**. Its tree is identical to the reviewed head `cd8fab2`. All PR checks passed. The Netlify
checks belong to the legacy second host and are not required; that host was not verified.

**Production deployment.** The Vercel status on `af86403` was success, deployment `GMkxfm3mA49KvhmDAukVW3msKETm`. The Vercel dashboard was
not opened. Login-free proof that `https://talal-claude.vercel.app/pc` switched:
- **Before the merge:** no "Connect selected cable" text; chunk list hash `a9d08d16…`.
- **After the merge:** the text is present; chunk list hash `30dbe9d0…` (`evidence/production-af86403/public-chunks-*.txt`).

**Live checks on the public site.** Fresh Playwright contexts, no Vercel login, real UI input, software GL, desktop 1440:
- `connect-cable.mjs`: **EN 16/0, AR 16/0**. It covers:
  - the refusal before the parts are in;
  - the closed side panel refused with nothing saved;
  - one press per lead as one action, with the lead kept selected and the camera still;
  - a double press done once;
  - one Undo taking back only that lead, with the robot's whole-lead line;
  - the existing step-by-step plugging, then the button completing the remaining end;
  - one-click installation of every part;
  - reload, no page errors and no missing site files.
- `planner-start.mjs`: **EN 11/0** (Start assembly with saved groups, whole-action Undo after reload, malformed stored groups).
- Logs and screenshots: `evidence/production-af86403/`.

**Limits.** No phone-width or physical-device check of the new button; its PC-on and occupied-socket refusals are covered by unit tests
only. This documentation update follows in its own PR.

## "Connect selected cable" button — Claude, 2026-11-28 (PR #9, merged as `af86403`, see above)

One optional button, from `main` `6cf1fdd`. Nothing else changed: layout, camera, models, part installation and the existing cable
controls are as they were.

**Where it is.** On the selected-part card, shown only when a lead is selected: "Connect selected cable" / "وصّل السلك المختار",
directly above the existing "Cable controls" button, which is unchanged.

**What changed.**
- `planConnect` in `one-click.ts` builds the connection from the existing engine pieces only:
  - Every loose end goes into the socket the learner already picked for it.
  - Otherwise it goes into the socket the robot guide points at (`simpleEndSocket`: the planned socket, else the first free
    equivalent one).
  - Each end goes in through the existing `plugSimpleEnd` the right way round (keyed and latched) and is saved as the usual `plug:` step.
- An end already in stays where it is, including a shared physical end that another lead put in (two SATA power leads on one modular
  PSU cable).
- The result is checked whole before anything is saved: the lead fully connected, no part and no other physical cable changed, and the
  steps replaying to the same build.
- Refusals change nothing and use the existing robot lines and engine messages: already connected, its parts not yet in, PC on, closed
  side panel (the page's existing guard), or a taken or unsuitable socket. Nothing is unplugged elsewhere.
- The steps are saved as one grouped action through the existing `groups` mechanism; a single missing end is one plain step. There is
  no new save format.
- One Undo takes back only those ends. The robot then uses its existing "unplugged the lead again" line instead of "one end", and the
  lead stays selected.
- Repeated presses are stopped by the existing step gate, and the button is disabled once the lead is connected.
- `planInstall` and `planConnect` share one replay check (`replays`).
- Two labels added (EN/AR), and the connect-cable tests.

**Verification (actual).**
- Gates passed: type-check, messages, `git diff --check`, build.
- Vitest: **89 files, 1163 passed, 21 skipped**. Eleven new tests cover:
  - a loose lead, plus one Undo;
  - one end already in;
  - a shared PSU end kept through Undo;
  - refusals that change nothing: connected, parts missing, PC on, look-alike socket;
  - an occupied socket refused while the default free equivalent works;
  - every lead of five valid builds connected with the parts unchanged: the practice air and Core i9 + liquid builds, Z790 air and
    280 mm liquid, and H81. In the liquid builds, the lead of the front fan taken out for the radiator is refused with nothing changed.
- Browser, real input, on build **`QJmwbJUJDmdVjqUOayhmO`** (`acceptance/connect-cable.mjs`, desktop 1440): **EN 16/0, AR 16/0**. It covers:
  - the refusal before the parts are in;
  - the closed side panel refused with nothing saved;
  - one press per lead as one action, with the lead kept selected and the camera still;
  - a double press done once;
  - one Undo taking back only that lead, with the robot's whole-lead line;
  - the existing step-by-step plugging, then the button completing the remaining end;
  - reload, no page errors and no missing site files.
- The existing full script on the same build, EN 1440: **203/0** (one-click parts, removal, manual wiring, camera, layout).
- Evidence: `evidence/connect-cable-QJmwbJUJDmdVjqUOayhmO/`. Earlier build `Np7j8N5ujeL9lvFmz4PAp` (14/0 each, before the Undo line, the
  panel check and the five-build test) is in `evidence/earlier-builds/`, with its harness fault (a uniqueness check over the whole
  history).

**Limits.**
- The browser check is desktop only. The PC-on and occupied-socket cases are covered by unit tests, not in the browser.
- The PR preview built on Vercel but is protected and was not opened.
- No physical device.
- Not merged or published.

## Released to production — one-click installation, 2026-11-28 (Claude, owner-authorized)

The owner approved merging PR #7 and publishing it. **PR #7 was merged** with `gh pr merge --merge --match-head-commit
13acdb7…` into **`main` = `3783392b6053fee905dd75ab1fc19292527d7335`**. Its tree is identical to the PR head `13acdb7`, which is
the reviewed product commit **`fc9738f`** plus Codex's documentation only. The checks before merging all passed. The Netlify checks
are a legacy second host, not required, and were not verified. `main` has no branch protection.

**Production deployment.** The Vercel status on `3783392` was success, deployment `B4ZRjzURa7E5tLSyx8Ak8xQ53oWv`. GitHub's deployments
API lists no record for it, and the Vercel dashboard was not opened in this pass, so its "Production" label and domain list were not
seen directly. Login-free proof that the public domain switched comes from `https://talal-claude.vercel.app/pc`:
- **Before the merge:** the page referenced 17 script chunks and contained the old hint "Tap a part, then tap its place".
- **After the merge:** it references a new set of 17 chunks (`evidence/production-3783392/public-chunks-*.txt`) and contains the new
  hint "Right-drag or two fingers…".

**Live checks on the public production site.** These are fresh Playwright contexts with no Vercel login, real UI input and software
GL. The scripts are the same as the local matrix, plus a new check that no `/_next` or `/assets` file fails to load:
- `one-click.mjs`: **EN 1440 203/0, AR 1440 203/0, EN 430 200/0, AR 430 200/0**.
- `planner-start.mjs`: **EN 1440 11/0**. This targets Start assembly, whole-action Undo after reload, and malformed stored groups.
- **Total: 817 passed, 0 failed.**

What these runs covered on production:
- VTE branding, the 3D scene, and every site file loading.
- Planner storage add and remove.
- One click per part for every part, including the CPU and memory.
- A blocked graphics card that names the board as its prerequisite and changes nothing.
- One Undo taking back a whole installation, including after a reload and after Edit my build → Start assembly.
- Selection after reload.
- The desktop sidebar physically left of the view in EN and AR.
- The phone stack with no horizontal overflow.
- Orbit, vertical angle, pan, zoom, Focus selected part and Reset view, with no step recorded.
- The camera unchanged by selecting, installing, choosing a place and Undo.
- RGB, removal and a lead connected by their own controls.
- Switching language both ways.
- The practice build's resume line and its liquid cooler, blocked and then installed whole.

Logs and screenshots are in `docs/handoff/2026-11-28/evidence/production-3783392/`. The 430 px runs use Chromium touch emulation,
**not a physical phone**. Earlier local matrices remain local evidence, not production evidence.

**Limits.**
- No physical phone or tablet was tested.
- The Vercel dashboard's production and domain labels were not viewed; see the deployment proof above.
- The Netlify copy of `main` was not verified.

This documentation-only update follows in its own PR.

## One-click installation, left sidebar, free camera — Claude and Codex, 2026-11-28 (review complete; merged as `3783392`, see above)

**Branch** `feat/one-click-install`, from production `main` at `1d744a3` (PR #6 merged by the owner). Owner decisions 23–25 in
`docs/DECISIONS.md`; `CLAUDE.md` updated (one click supersedes "every educational step needs its own click").

**What changed.**
- `one-click.ts` (new): `planInstall` builds the whole fitting of the selected part from the existing saved engine steps, in the
  installing direction only (keyed parts through `nextHandStep` with a whitelist per phase, coolers through `nextCoolerStep`
  without loosening/lifting moves, board/PSU/drive/fan through prep, place and screws), bounded at 80 steps. It accepts only a fully
  installed end state, refuses if any other part's attachments or any cable changed, and replays the steps from the start to the
  same build before returning. Refusals: turn off, already in, a mandatory prerequisite (`simpleBlock`, or the board for a
  liquid cooler), a taken/unsuitable/missing place, a fan in a radiator's place (named, never moved), or the engine's own refusal.
  No pump-only success: a liquid cooler installs whole once the board is in the case (its block can still be fitted on the bench by
  the step-by-step controls, decision 15). Places: memory by the board manual's population, M.2/bay/fan by the plan's place,
  else the first free fitting one; the learner may choose another.
- Saves: optional `groups` ([start, end) ranges) in the snapshot; one Undo takes back a whole group; a single step after it is
  undone alone first. When steps leave the history (a `part:` step removed, or the plan edited in the planner: `rebaseProgress` and
  `snapshotFromHistory`), an installation that keeps every one of its steps stays one action at its new place, and one that lost a step
  is no longer grouped (`survivingGroups`, which reads stored groups with the same `parseGroups` check as loading a save, so malformed
  metadata is dropped and never stops Start assembly). Groups are dropped when a migration rewrites the history, and a malformed list is dropped
  without rejecting the save. Saves without groups behave as before; older code ignores the field.
- Page: the sidebar card (selected part, status ready/installing/installed/blocked, place chips with "recommended", "Required
  first" vs "Tip", Install selected part, Undo, robot/motion/RGB) replaces the toolbar above the view. Parts list directly under the
  card; robot, modes and power below it. Desktop: sidebar physically left in EN and AR (grid areas; Arabic content stays RTL),
  sticky with its own scroll so any part is chosen with the view in sight. Phones: one column (card, view, robot, parts, modes/power).
  Scene taps only choose a place; the button installs. The old per-part panels remain folded as secondary controls and for removal.
  Robot select/resume/What next/Help follow the part's plan; lines carry place ids, named in the current language when drawn.
- Camera: pan (right-drag, Shift-drag, two fingers), zoom to the pointer, min distance 40; pivot kept near the build; "Focus
  selected part" and "Reset view" buttons. Nothing else moves it (the lever/clip glow and the robot's lever pointing were removed).

**Codex review findings fixed in this round:** pump-only AIO success removed; strict all-parts tests; 430 px grid regression
(`.viewer` kept its named area); resume/next/help pointed at manual steps; desktop parts list started below the view; robot place
names stayed in the previous language after switching; grouped Undo lost after editing the plan; malformed stored group metadata could break Start assembly.

**Verification (actual).**
- `npm run type-check`, `npm run check:messages`, `git diff --check`, `npm run build`: passed. Vitest `apps/web packages content`:
  **89 files, 1152 passed, 21 skipped** (skips: unconfigured DB/provider). New `one-click.test.ts`: 25 (whole fitting per part type,
  continuing a hand-started fitting, recommended memory slots, taken places, contact-frame direction, retention ring, refusals with no
  mutation, AIO blocked before the board and by the case fan, full AIO action and Undo, grouped Undo/reload/older saves/malformed
  groups/remapping, plan edits keeping or dropping whole installations, malformed stored metadata through rebase and Start, and every
  part of five valid builds in the guide's order with no refusal except the named case fan).
- Browser **matrix**, real input on production build **`XUNzlQUOqHsdqY-cc2WY5`** (own server, port 3031), script
  `docs/handoff/2026-11-28/acceptance/one-click.mjs`: **EN 1440 202/0, AR 1440 202/0, EN 430 199/0, AR 430 199/0** (802 passed, 0 failed).
  Covers planner storage add/remove, layout rectangles (desktop left of the view; phone full-width stack without overlap), the last
  part reachable with view and card visible, blocked prerequisite with no change, every part by one click with one group each and no
  lead connected, camera unchanged by selecting/installing/choosing a place/Undo, place choice, double click, Undo, reload, an older
  save without groups, removal and a lead by their existing controls, RGB, orbit/vertical/pan/zoom/focus/reset with no recorded step,
  language switch both ways, the practice build's resume/What next/Help, and its liquid cooler (blocked before the board and by its
  front fan with no change, the fan out by its own controls, then one action, Undo, reload), and an edit in the planner (the removed
  drive's steps leave; the untouched installation keeps the same steps as one action).
  The 430 px runs use Chromium touch emulation: **not a physical phone**.
- **Final build `esMaE-ShynIKrPgKJVkBf`, targeted** (`acceptance/planner-start.mjs`): the only product change from the matrix build is the
  stored-groups guard. Start assembly with an unchanged plan keeps both installations as one Undo each, also after reload; four kinds of
  malformed stored groups are dropped at Start with every step kept and Undo then one step: **EN 1440 10/0, AR 430 10/0**. The full matrix
  was not repeated on this build. Codex independently checked the unchanged-plan path in the UI on `XUNzlQUOqHsdqY-cc2WY5`.
- Harness failures kept apart (`evidence/*/harness-failed/`, `evidence/earlier-builds/`): tab after reload, reselecting the fan, a
  "Settings" button sharing the locale-switch class, a view rectangle measured before a scroll, a plan-edit check placed after groups
  were deliberately removed, tapping an already selected tile. Earlier builds `oP-ZFLvYPpLDicEZ9pYD5`, `qwk4gMTGMDVKoGM5dSw5g` and
  `i6E_cFaNPaGOtAjWTUkmk` (previous matrix 790/0) were superseded after Codex's findings.

- Deployed preview (Codex, owner's existing native Chrome session, protection unchanged): Vercel deployment
  `2kSBDdywoFbSJJKkYAXQRreimUbW` showed Ready/Latest, Preview, source **`b6e7eca`**; the branch URL's `/pc` opened the app and the 3D
  scene rendered. Practice build: i5 installed by one click (1/8), one Undo (0/8, CPU back), reload (0/8, CPU still selected, resume says
  Install), EN→AR (localized socket name, sidebar physically left). This is a **bounded smoke check of `b6e7eca`**: it predates the
  plan-edit grouping fix below and is not a remote run of the browser matrix.

**Final independent review.** Codex rechecked product commit **`fc9738f732a1108ecbe28d87178fbeea213d247a`**. Types, messages,
whitespace and Vitest (1152 passed / 21 skipped) passed independently, as did all four tests in the two older preservation review configs.
Vercel deployment `GjveCrReXr1cKK2hPDcQSWzCsXNu` visibly showed Ready/Latest, Preview, and that exact source commit. The protected
branch URL opened through the owner's existing Chrome session without changing protection. On the deployed app: fresh Gaming plan,
one-click CPU and RAM (2/9), Edit my build → Start assembly, one Undo removed the whole RAM action (1/9), then reload and one Undo
removed the whole CPU action (0/9). Arabic messages named the whole undone part, selected parts and saved progress were correct,
the sidebar was physically left, and the 3D scene rendered. This is a **bounded deployed smoke check**, not the full local matrix.
See `docs/handoff/2026-11-28/CODEX_FINAL_REVIEW.md` for the review and release boundary. Claude acknowledged the result and stopped edits.

**Limits / not verified.** No physical phone/tablet. An engine refusal
quoted by the robot stays in the language it was said in. In Arabic the site's floating Help button sits over the sidebar's lower-left
corner (its existing position; the list scrolls past it). The 400-step save limit is unchanged. No `main` merge or production release.

## Release preparation — Claude, 2026-11-28 (physical device and owner approval still pending)

**Git state.** `fix/wiring-handoff-2026-11-26` was clean and equal to `origin` at `391c0ef`; no newer work existed. `main` is `7354c3e`, which is the merge base, so merging is a fast-forward (60 commits before this one).

**Real-device verification: not performed, still pending.** No phone or tablet was reachable from this Mac: `system_profiler SPUSBDataType` listed none, `xcrun devicectl`/`xctrace` are absent (no Xcode), and there is no `adb`. iPhone Mirroring is installed, but the computer-use request to open it was refused because macOS Screen Recording permission is not granted to the Claude app, so whether a paired iPhone exists was not checked. No device, emulated or deployed browser check was run in this session; nothing here is a device result. The owner's fill-in checklist: `docs/handoff/2026-11-27/PHYSICAL_TOUCH_CHECKLIST.md`.

**Defects.** None newly reproduced; no product file was edited.

**What would enter `main`** (comparison: https://github.com/talal705/talal-claude/compare/main...fix/wiring-handoff-2026-11-26):
- Product source is identical to the reviewed `0619a3b`: `git diff 0619a3b HEAD` outside `docs/` and this file is empty. Codex's gates (1127 passed / 21 skipped, types, messages, build) and 436 local browser assertions ran on this source; its deployed smoke check ran on `4d28127`, same product source.
- Vercel preview builds reported to GitHub as success: `0619a3b` (`7iXTLF8qD4s89qMKyEk8BxD9sa1P`), `4d28127` (`2AA65o7WXvGM15sngJfgmGoa3yQK`, smoke-tested), `391c0ef` (`Fubi41zS9RGzqJRCkVuEr4Vb2BCY`). The branch URL serves the newest branch deployment.
- Before this commit: 288 files, +16122/−942; outside `docs/`, 114 files, +9930/−942. Besides the PC lab, this includes site-wide changes: the rename to VTE (`c42aa0d`: site name, hero, README, tutor system prompt) and the concise-code refactor of shared storage/database error helpers (`81bfb14`, `606dc4e`: `apps/web/lib/storage/*`, `apps/web/lib/server/db/*`, and a removed legacy re-export in `tutor/anthropic.ts`). `apps/web/next-env.d.ts` (generated by Next) now points at the build types path instead of the dev one; left as is. About 17 MB of handoff evidence under `docs/handoff/` (absent from `main`) would also enter `main`.
- This commit changes documentation only; `git diff --check` is its check.

**Remaining before merge:** (1) the physical phone/tablet checklist, with any failure fixed and retested; (2) the owner's explicit approval of the tested version and of the limits above. No `main` merge or production deployment has been made. After approval: merge through the pull request, confirm the production deployment's commit, test the main public URL.

## Earlier follow-up — protected preview smoke-tested, 2026-11-27

Codex used the newly available native computer-use connection and the owner's existing Chrome session to open the actual protected preview. Its Vercel dashboard visibly confirmed **Ready / Latest**, branch `fix/wiring-handoff-2026-11-26`, source **4d28127**. Deployed checks covered storage add/removal/reload, CPU click steps and orientation refusal, undo/reload/resume, Arabic/RTL, RAM clip/orientation/seating, RGB and M.2_1's source note and saved held state. No protection/sharing setting changed; no product code was edited.

This resolves the earlier access obstacle for a **bounded deployed smoke check**, not a remote rerun of the 436 local assertions. Physical-touch hardware remains pending, and `main` merge/production publication remain unapproved. Exact evidence and limits: `docs/handoff/2026-11-27/DEPLOYED_PREVIEW_VERIFICATION.md`. Earlier local results and implementation records below remain historical evidence.

## Latest verification — Codex final PC journey, 2026-11-27

Owner authorized Codex to complete the four final verification tasks directly. Product source at `0619a3b` (checkout `1b15b24`) is unchanged; no confirmed product defect required a repair. A fresh production build **`-f6Q4maBozU16L9dULuXh`**, served on the separate local port **3027**, passed **436 browser assertions**: fresh planner-to-startup journeys 49 EN1440 + 49 AR430, plus 338 assertions in 14 targeted runs for GPU removal, wiring/startup, robot targets, old saves, touch emulation, cooling and individually screwed parts. Types/messages/build passed; Vitest 88 files **1127 passed / 21 skipped**, preservation configs 1 + 3 passed. Failed harness/environment attempts are preserved separately and not counted as passes.

**Still pending:** actual protected-preview UI verification and a physical touch device. GitHub's confirmed branch URL opens **Login – Vercel** without authorized access; successful deployment status does not verify the app. Touch results are browser emulation only. No `main` merge or production release was made or approved. Detailed coverage, evidence and continuation: `docs/handoff/2026-11-27/RELEASE_VERIFICATION.md`; real-device checklist: `docs/handoff/2026-11-27/PHYSICAL_TOUCH_CHECKLIST.md`.

## Latest review — Codex, 2026-11-27

Product checkpoint **`0619a3b`**, branch `fix/wiring-handoff-2026-11-26`: the pending CPU/M.2 source-note correction is reviewed. The six product-file fingerprints match Codex's independently tested source (1127 passed / 21 skipped, types/messages and both preservation configs passed). The corrected board-note browser check passed **12/12 EN1440 and 12/12 AR430** on build `C-ppCM5hTjcfNxr1cNd47`; Codex inspected the saved logs and representative EN/AR screenshots. The original harness failures are preserved. Review details: `docs/handoff/2026-11-27/review/CODEX_BOARD_NOTES_REVIEW.md`.

No confirmed blocker remains in this bounded correction. The deployed preview and physical touch hardware are unverified; no `main` merge or production release is authorized. Implementation records below describe the earlier review status and build-specific coverage.

## Current status — GPU removal, side panel, robot marks, refusals (Claude, 2026-11-27; awaiting Codex review)

Branch `fix/wiring-handoff-2026-11-26`, on top of `56b3af2`. Not reviewed by Codex yet; no main merge or production release.

**Confirmed product defects, fixed.**
1. *Closed side panel:* the engine refused installing into a closed case, but the page let the card's lead be taken out, its
   screws removed, the latch opened and the card lifted with the panel closed. Now `commit` (the one place a page step is saved)
   refuses a step whose *actual change* is behind the panel (`simpleChangesBehindPanel`: the part moved, its mechanism/hardware,
   or the lead end plugged/taken out), says "open it first", and changes nothing. Judged per action and endpoint, so bench work,
   opening the panel, power-off, mains and PSU switches stay free. Not an engine rule: older saves that did such steps still replay.
2. *Robot ring through parts:* the target ring (drawn with depth test off) showed even when the target was hidden (seen on the PSU
   socket through the case floor, `evidence/before-fix-ring-through-case-en-1440.png`). Ring and dotted line now share one
   visibility: only while the target is in view and unobstructed.
3. *Refusal messages:* an occupied socket said "A cable is already plugged in here." (no socket, no next step); now names it and
   says choose a free socket or unplug first (engine message, so the advanced lab shows it too). A wrong-kind socket now ends with
   where the plug goes. The latch-keyed reversed line now ends "Turn it round."

**Tests.** `side-panel.test.ts` (each card removal/reinstall step, both lead ends, readiness controls, bench work; input state
unchanged), `wiring-refusal.test.ts`; both red first. Browser: `gpu-install.mjs` extended (power and panel guards, saved steps and
build unchanged for every refused action, only the card's lead end out, one screw per click, latch, straight lift, undo removes exactly
one step and restores placement, reload, reinstall, camera compared after every single action; the view is framed per page load from
what is on show, and loading the same build twice frames it the same). New `pointer.mjs` and `touch.mjs`.
Harness faults fixed on the way (not product): folded part options not opened, re-clicking a selected tile/lead deselects it,
Arabic flip label regex, `placed` true before screws, older scripts need `CHROME=<path>` on this Mac.

**Gates on the final product code, all exit 0:** `npm run type-check`, `check:messages`, `vitest run apps/web packages` = 86 files,
**1120 passed, 21 skipped** (DB/provider unconfigured), review configs 25th (1) and 26th (3), `git diff --check`, `npm run build`
(BUILD_ID `uZ7rar7zMNAhWNTwgtCP8`).
**Browser on that one build (software-GL Chromium/Chrome, isolated storage), 616 passed, 0 failed** (logs in
`docs/handoff/2026-11-27/evidence/`): GPU 41 x4 and pointer 9 x4 and wiring/startup 50 x4 (en/ar, 1440/430); planner 8 + 8; legacy
SATA 8 + 8; screwed 24; touch emulation 12 en + 12 ar (390 px); cooling 40 en + 40 ar 430; AIO 16; CPU/RAM 9; M.2 31.

**Not verified / limits.** No physical touch device (touch is Chromium emulation only). The deployed preview has not been inspected.
From the first view most board sockets are behind the case frame or the card, so the robot does not point until the learner turns or
zooms; the scene's own cyan socket highlights (not the robot) still draw through parts and were left unchanged. (The latch note's wrong B760 citation is fixed, below.) Slot-cover and bracket-screw counts remain
documented approximations. Manual touch checklist: tap-install one part; drag the view with one finger and confirm nothing installs;
pinch zoom; rotate the phone; check Arabic buttons are easy to hit.
**Follow-up: the card's source note (second build).** The note cited "TUF GAMING B760-PLUS WIFI (E21279)". Checked against ASUS's
manual itself: E21279 (First Edition, November 2022) is the TUF GAMING **Z790-PLUS WIFI** manual, and its p. 2-19 describes the
**PCIe Slot Q-Release button** (press before fitting so the push-latch is fully down; lift the card slightly while pressing it to
remove). The note (en/ar) now says that for this board, and that the lab does not draw the button (the slot latch stands for it and
lifting is a separate step). Every other board gets `hands.gpuSourceGeneral`: general guidance, said to be unverified, citing no
manual (`simpleGpuSourceKey`, `gpu-source.test.ts`, red first). Catalog comment corrected to match; no rule or data change.
Not checked here: the other manual citations the page shows (M.2 Q-Latch, Intel socket steps) are Z790 references and may show on
other boards.
Gates on this code: type-check, messages, `vitest apps/web packages content` 87 files **1122 passed, 21 skipped**, review configs
(1 + 3), `git diff --check`, build **`TZ9esHDjtJ_wewq_APVYt`**, all exit 0. Re-run on that build: `gpu-install.mjs` en/ar x
1440/430, **42 passed each** (`evidence/build-TZ9esHDj/`). The other 616-check matrix above ran on `uZ7rar7zMNAhWNTwgtCP8` and was
not repeated (only this note's text and its key changed).

**Follow-up: CPU-socket and M.2 source notes, by board and slot (third build).** Base `3af4dda`; pending change, product only in
`SimplePcLab.tsx`, `companion.ts`, `simple-model.ts`, `labs.json` (en/ar), `content/catalog/motherboards.ts` (a note string). No engine,
save format, geometry, camera, assembly step or route change.
- *M.2 note* (`simpleM2SourceNote`) follows the board and the slot's actual retention: Q-Latch boards cite their own manual and the
  page for that slot (Z790-PLUS WIFI E21279 pp. 2-8/2-10/2-8/2-11; Z790 D4 E20581, same pages); B760M-A cites E21693 p. 1-14 for the
  screw-and-stand fixing; with no slot chosen nothing is claimed. Any other case: general guidance, labelled unverified. Pages checked
  against the E21279 PDF (2-8 to 2-11); E20581 and E21693 pages are the catalog's existing records.
- *CPU note* (`simpleCpuSourceKey`): the Z790-PLUS WIFI manual only on that board (the old text also called its lever steps those of the
  H81 board, removed). D4, B760M-A and H81M-K show ASUS's general CPU guide (FAQ 1047659, which covers LGA1700/LGA115X, read in full) labelled
  "not checked against this board's manual"; AM4 likewise. The D4 catalog note no longer claims E21279.
- *Robot:* a screw-held slot no longer gets the Q-Latch refusal line (`m2ScrewFirst`; `simpleM2OpenFirstKey`).
Regressions: `board-sources.test.ts` (5, red first), plus `gpu-source.test.ts`.
**Gates on this code, all exit 0:** `npm run type-check`, `check:messages`, `vitest apps/web packages content` 88 files **1127 passed, 21 skipped**
(DB/provider, not passes), review configs 1 + 3, `git diff --check`, `npm run build` -> BUILD_ID **`C-ppCM5hTjcfNxr1cNd47`**. Port 3011
was confirmed to serve that exact build (page and `_buildManifest.js` carry the id) and the six product files' SHA-256 match Codex's fingerprint
file. Browser, `board-notes.mjs`, all four planner boards, on that build: **EN 1440: 12 passed, 0 failed; AR 430: 12 passed, 0 failed**, 7 screenshots each
inspected (`evidence/build-C-ppCM5hTjcfNxr1cNd47/`).
*Failed/skipped/not run, kept:* the first two runs of the original harness (EN 1440 and AR 430) ended 8 passed / 3 failed, because the M.2_1 buttons are in the
toolbar, not under `details`: harness defect, logs kept as `original-harness-FAILED-*.log`. The harness now scopes to the toolbar and captures
screenshots with a bounded wait whose failure is a separate "not captured" line (0 occurred). Codex's earlier review copy
(`docs/handoff/2026-11-27/review/board-notes.review.mjs`, EN 1440: 9 passed, 1 failed on a B760 screenshot timeout) is unchanged. Not run: any other
width/language pair, drive lengths other than 2280 (the notes cover the offered 2280 drive), the 616-check matrix of the previous build (product
files for those paths unchanged in this follow-up except as listed). The deployed preview is not inspected. Z790 D4, B760M-A and H81M-K CPU steps remain
unverified against their own manuals.

A `next start -p 3002` left from an earlier session serves this folder's `.next`, which has since been rebuilt; restart it before use.

## Earlier status — Codex review completed, 2026-11-27

Reviewed product checkpoint **cfa731c** on **fix/wiring-handoff-2026-11-26**. Known independently reproduced blockers are fixed, including valid legacy shared-SATA saves. Codex independently confirmed types/messages, both review configs and **1114 passed /21 skipped** in 84 files. Production build passed;346 comprehensive browser checks preceded the final parser-only migration, with8 EN + 8 AR targeted cases after it. Exact evidence, remaining visual/device limits and continuation instructions: **docs/handoff/2026-11-26/CODEX_FINAL_REVIEW.md**. No main merge/production release is authorized by this review.

## Shared-SATA save migration handoff, 2026-11-26 (implementation record)

Workspace `/Users/most/Documents/Codex/VTE-completion-2026-11-25`, branch `fix/wiring-handoff-2026-11-26`, local commits only (no push, `main` merge or deploy). Latest commits: `d510856` (review follow-up), then the commit for this migration. Earlier: `c8ec69a`, `a8cf604`, `847f7d0`.

**Exact delta of this commit (parser only):** `parseSimpleSnapshot` in `/Users/most/Documents/Codex/VTE-completion-2026-11-25/apps/web/components/pc/simple-model.ts` accepts a stored `connected` list if it equals the corrected physical-end derivation **or exactly the list the earlier per-lead derivation (`legacyConnectedList`) produces from the same history**, and rewrites it to the physical one. History and actual ports are untouched; any other mismatched/tampered list is still refused.
Why: before `d510856` two leads sharing one modular PSU source were counted per lead, so a valid save (second lead's already-in source step never recorded, only the first lead listed) was rejected after the physical-end fix.
Regression: `plan-model.test.ts` "migrates a save made by the earlier per-lead derivation…" (migration, history unchanged, reload stable, one-end undo, reconnect of the shared source through either lead, rejection of `[second]`, extra/bogus/empty lists and of the full history with the old list). Independent probe `/Users/most/Documents/Codex/VTE-completion-2026-11-25/docs/handoff/2026-11-26/review/shared-sata-power.test.ts` passes.

**Gates for this delta (all exit 0):** `npm run type-check`, `npm run check:messages`, `vitest --config docs/handoff/2026-11-26/review/vitest.config.mjs` (3 tests), `…/2026-11-25/review/vitest.config.mjs`, `npx vitest run apps/web packages` = 84 files, **1114 passed, 21 skipped** (DB/provider integrations unconfigured, not passes), `git diff --check`, `SWC_NATIVE_BINDING_CACHE=/private/tmp/talal-review-swc npm run build`; own server restarted on 3002 (PID/cwd verified first).
**Targeted browser on that new build** (`/Users/most/Documents/Codex/VTE-completion-2026-11-25/docs/handoff/2026-11-26/acceptance/legacy-shared-sata.mjs`, seeded from `seed.test.ts`): EN 1440 **8/8**, AR 430 **8/8**: the legacy two-SATA save loads (not reset), both leads connected, reload keeps history, one Undo takes back exactly one step (second lead loose, first stays), reload agrees; no page errors.

**Full-matrix browser results preserved from the build immediately before this parser-only delta (`d510856`, logs `/tmp/f-*.log`, Codex counted 346 checks, all exit 0):** `wiring-startup.mjs` EN 1440/EN 430/AR 1440/AR 430 = 50/50 each; `gpu-install.mjs` EN 1440 10/10; `planner-storage.mjs` EN 1440 and AR 430 8/8 each; `2026-11-23/acceptance/cooling.mjs` 40/40, `aio.mjs` 16/16; `2026-11-25/acceptance/screwed.mjs` 24/24; `2026-11-21/acceptance/m2.mjs` 31/31, `cpu-ram-click.mjs` 9/9 (cooling/aio/screwed/m2/cpu-ram EN 1440 only). They were **not** repeated for this delta because it changes only the load-time list validation, not any UI, scene or step behavior.
This **replaces** the stale "29/29" and the false "no cooling/GPU/fan scripts" statements in the older sections below: cooling/aio/screwed/m2/cpu-ram scripts exist (paths above); `2026-11-20/acceptance/*` CPU/RAM scripts exist and were not rerun; GPU had none until `gpu-install.mjs` (install path only).

**Still not verified:** GPU removal and GPU at 430/AR; shared-SATA behaviours other than the legacy-save load/undo in a browser; 3D pointer pixels for a chosen alternate socket (checked through guide targets); wording of the occupied-socket reason. Screenshots: `/private/tmp/vte-shots-final/`. Stage 10/11 are **not** declared accepted; Codex remains reviewer.

## Earlier status — Codex Stage 11 review fixes + final verification, 2026-11-26 (superseded: its 'gaps' list is corrected above)

Commits on `fix/wiring-handoff-2026-11-26`: `847f7d0` (review fixes), `a8cf604` (crash fix, label, acceptance scripts). Local only.

**Fixed (Codex blocker + review points).**
- Startup no longer requires every part incl. optional fans: `pressSimplePower`/`startSimplePC` judge the real engine only (plus the documented liquid-cooling lab rule);
  `evenIfIncomplete` is gone. `simpleBootPartsIn` (all parts but case fans) drives the "parts missing" message and next-tab guidance. The `optional-startup` probe passes and
  an ordinary-suite regression covers it (boots without the optional fan; not reported as a finished build).
- Robot and lit sockets follow the end and socket the learner chose (`guideFocus(..., picked)`, `simpleSceneTargets(..., endIndex)`); loose ends are clickable (`simpleActiveEnd`);
  an unplugged end becomes the active one with no stale socket/turn. "Unplugged" robot line now says one end is out (EN/AR). `undo()` reports the real power state.
- Real defect found by the browser run: powering a complete planned build without a liquid cooler crashed the page (`simplePartInstalled("aio")` read `spec.mount` of undefined). Fixed + regression.
- Non-fan optional leads said "Case fan · optional"; they now say "Optional for startup" (EN/AR).
- Misleading "older save" test replaced by a complete pre-`sys` running save (restore, first power-off, reload); malformed/impossible `sys:` forms are tested.

**Verified on the final build (`a8cf604`, `npm run build` OK, own server on 3002):** type-check, EN/AR parity, both review configs, `npx vitest run apps/web packages` = 84 files, **1112 passed, 21 skipped** (DB/provider).
Browser (Playwright, isolated seeded storage, saved plan `ytl_pc_plan*`): `docs/handoff/2026-11-26/acceptance/wiring-startup.mjs` (seeds from `seed.test.ts`) 29/29 EN 1440 and 29/29 AR 430 at that time (since rewritten: now 50/50 on four viewport/locale combinations, see above): reversed plug refused, equivalent/alternate SATA socket recorded and reloaded,
one end out/undo/reload, wrong-kind socket refused, older whole-lead save one-end removal, readiness failure/steps/success/reload/off/undo, boot without optional fan, fault mode opens.
Older scripts on the same build: `2026-11-21/acceptance/m2.mjs` 31/31, `cpu-ram-click.mjs` 9/9 (EN 1440; Chrome app). Screenshots (inspected EN 1440 and AR 430) in `/private/tmp/vte-shots/` (`wiring-ends-*`, `readiness-*`, `optional-boot-*`).

**Not run / gaps (honest):** AR at 1440 and EN at 430 for the new script; occupied-socket and fault-mode wrong-header unplug in the browser (unit-tested only); planner add/remove of duplicate storage, cooling/GPU/fan acceptance (WRONG at the time: cooling.mjs, aio.mjs, screwed.mjs exist and were run later; see the latest section);
the robot's pointer position for a chosen alternate socket is tested at the guide-target level, not visually; seeded saves skip the long part-by-part clicking (those flows are covered by the m2/cpu-ram scripts only). Stage 10/11 are **not** declared accepted; double-click gating and camera stability were not re-measured here.

## Earlier status — Claude Stage 10 completion + Stage 11 readiness, 2026-11-26 (superseded)

Branch **`fix/wiring-handoff-2026-11-26`** (builds on `ad15c71`, `ad5eed3`; nothing reset). Local commits only; no push, `main` merge or deploy.

**Stage 10 (per-end wiring) — done in source.**
- The real UI unplug callback is `unplugEnd(key, index)` in `SimplePcLab.tsx`: `unplugSimpleEnd` + `withUnplug` through the shared
  `commit` helper (so the fault build keeps its own trail). It no longer calls `disconnectSimpleCable`/`withoutCable`, which dropped
  the whole lead's history. `disconnectSimpleCable`/`withoutCable`/`connectSimpleCable` remain only for old-save replay, the fault
  builder and tests; no learner control calls them.
- `CablePanel` lists each end with its actual socket and a "Take out" button for every end that is really in (`actualEndPort`,
  so a wrong header counts). Captive PSU sources are not ends, so they are never offered. The held socket is reset when an end is
  removed and ignored when it is not one of the active end's choices.
- Every socket that takes the plug (same connector, function, keying and role) is listed first and never capped; only look-alikes are
  capped (8). A lit socket in the 3D view is chosen like its button. Scene targets and the robot's port target follow the active end
  (a modular lead's PSU side first) and the actual socket once plugged (`simpleEndSocket`, `simpleSocketName`).
- Saved forms unchanged from the earlier packet: `plug:<lead>:<end>@<socket>`, old `plug:<lead>:<end>`, `unplug:<lead>:<end>`, old `cable:<lead>`.

**Stage 11 (readiness/startup) — done in source.**
- New history step `sys:<control>:<value>`: `panel:closed|open`, `wall:in|out`, `psu:on|off`, `power:on|off`, each replaying one existing
  engine action (`set_side_panel`, `set_wall_power`, `set_psu_switch`, `press_power`/`power_off`). Save keys and versions unchanged.
- `nextReadiness` marks the next control (panel → mains → PSU → button) but does not force an order; the engine reports the real
  fault (e.g. `psu_switch_off`). `pressSimplePower` runs the real startup on the build as it is: success keeps the PC running (saved as
  `sys:power:on`); failure changes nothing (no state, no step) and the result panel names what to do first when only the readiness
  controls are missing. A running PC only offers "Turn the PC off" (`sys:power:off`); other controls are refused with the existing message.
- `powered` is derived from the last `sys:power:*` step; a save whose flag and history disagree is refused. Older saves that say
  "running" with no step still start through `startSimplePC` and switch off by clearing the flag. Plan edits keep panel/mains/PSU steps and drop the power press.
- `startSimplePC` (one-action start) is kept only for the fault finder and older saves. Optional case-fan/lighting leads are not boot requirements.

**Verified:** `npm run type-check`, `npm run check:messages`, `npx vitest run apps/web packages` = **84 files, 1105 passed, 21 skipped**
(DB/provider integrations unconfigured), both review probes pass. New regressions in `plan-model.test.ts`: legacy whole-lead save then one-end
removal, partly connected lead, fault trail, lit equivalent sockets/actual-socket target, readiness order, save/reload/undo/power-off,
real-fault failure without side effects, optional leads, plan rebase.
**Not done:** production build after the final change, the browser matrix (planner, CPU/RAM/M.2/cooling/GPU/fans/wiring/startup, EN/AR,
430 px, undo/reload, camera, double-click gating), screenshots and any deployed-preview check. React components have no unit-test harness here,
so the UI callbacks are covered by the model calls they make, not by rendering. Scene geometry, the lit-socket click and the readiness panel
layout are unseen in a browser. GPU cover/bracket counts stay schematic. No acceptance script covers the simple lab, so none was changed.

## Earlier status — Codex small fixes, 2026-11-26

Continue **`fix/wiring-handoff-2026-11-26`** in `/Users/most/Documents/Codex/VTE-completion-2026-11-25`.
The owner authorized Codex to handle bounded small fixes/tests and prepare a handoff; Claude continues the larger work.
Product-fix commit **`ad15c71`** includes all earlier Stage8/9/cooling work and the interrupted wiring model.

Codex restored compilation, fixed loading the new plug/unplug save forms, wired the actual selected socket into the UI save
callback, corrected EN/AR undo/instructions and marked occupied socket choices. Seven new regression cases passed;
types, message parity and production build passed. Broad suite: **84 files, 1096 passed, 21 skipped** (DB/provider unavailable).
No final browser/visual/device check, main merge or production deployment was performed.

Claude still needs the per-end disconnect UI, endpoint/scene/guide consistency, Stage11 readiness/power/off recovery and final
browser acceptance. Read **`docs/handoff/2026-11-26/CODEX_SMALL_FIXES_HANDOFF.md`** for all changes and actual results, then
**`NEXT_CLAUDE_PROMPT.txt`** alongside it. Older quota/type-failure notes below are historical and have been superseded.

## Current work — assembly completion checkpoint (2026-11-25)

The owner authorized continuing the full agreed PC-assembly roadmap through Stage 11, with Claude implementing and
Codex reviewing. Older stage-by-stage stop instructions no longer block this authorized work. Other site sections stay intact.
Work is isolated in `/Users/most/Documents/Codex/VTE-completion-2026-11-25`, branch `feat/assembly-completion`.
The original workspace remains on the working cooling-fix branch; no `main` merge or production deployment was made.

- Based on `4c1b333`; local WIP checkpoint `d58ef7b` adds staged SATA/PSU/fan placement, position choices, per-screw removal,
  scene fastener visibility and tests. Cooling repair `afd162e` was cherry-picked as `3dce2b5`.
- A second pass adds preliminary fan-bank constraints and corrected supplied-fan positions, and changes physically valid
  PSU/fan orientations from forced choices to advice. These are partial implementation changes, **not accepted release work**.
- Claude hit its five-hour usage limit while implementing; the CLI reports reset at **20:40 Asia/Riyadh on 2026-11-25**.
  Per the owner's established role split and previous preference to wait for Claude, Codex completed review/checkpoint work
  rather than silently taking over product implementation.
- Independent checks on the saved product source: `npm run type-check`, `npm run check:messages`, `npm run build` passed;
  `npx vitest run apps/web packages`: **83 files, 1064 passed, 21 skipped** (unconfigured database/provider integration).
- **Additional review reproduction FAILED:** a motherboard with its own cooler lead connected internally is refused for
  lifting even after all its screws are removed (`unplugFirst`). Both ends travel with the board. This defect is not covered by
  the green broad suite. Run `npx vitest run --config docs/handoff/2026-11-25/review/vitest.config.mjs` to reproduce.
- Remaining work includes that confirmed blocker, actual alternate mount targets/robot consistency, fault-mode removal
  intent, save/rebase migrations, verifying fan-bank claims, individual GPU covers/bracket screws, wiring/final-readiness
  completion and the final EN/AR desktop/430px browser/visual checks. Earlier/interrupted browser runs do not verify this source.

Read `docs/handoff/2026-11-25/review/CODEX_REVIEW.md` for findings and evidence, `IMPLEMENTATION_SCOPE.txt` for the full
authorized scope, and `RESUME_CLAUDE.txt` for a ready continuation instruction. The broad checks passing do not mean this
checkpoint is ready to release. Preserve all current work and complete review findings before publishing a final preview.

## Assembly completion — first repair packet (2026-11-26, branch `feat/assembly-completion`)

Not a completion claim; stages 8 (per-screw GPU bracket, per-cover slot covers), 10, 11 and the full browser/visual gates are still open.
- **Carried-board lead blocker (confirmed, fixed).** `simpleLiftBlock` rejected lifting a board whose own cooler lead was plugged into that same board. Now only a lead *crossing* the carried assembly (board + the parts it carries) blocks (`leadCrosses`): the CPU_FAN lead stays attached; an external PSU/case lead still blocks. Regression in `screwed-parts.test.ts` (internal lead lifts, replays after reload; ATX to a PSU blocks; undoing the PSU-side plug unblocks) and Codex's saved reproduction (`npx vitest run --config docs/handoff/2026-11-25/review/vitest.config.mjs`) both pass.
- **Fault mode (note 1, confirmed by reading the code, fixed).** The removal-direction helper read `saved.history`; a fault build now keeps its own `trail` and the frame-screw baseline it started from (`boardFrameScrews`, a finished build starts "2222"), so the first loosening is read as removal. Regression in `faults.test.ts`. The React wiring itself has no component test; it is covered by the types and the helper, and needs the browser pass.
- **Rebase (note 5).** `rebaseProgress` now decides "only the suggested place moved" from the from/to `PartSpec`s (`isPositionSpec`), not the page's active model. Tests: adding a fan keeps everything; removing the last drive undoes only it; another fan model undoes only that fan.
- **Chosen bay/fan place (note 9).** One value (`chosenPosition`) drives the controls, the scene targets (`pick:` clicks, only the chosen place glows, none implied before a choice), the robot pointer (`guideFocus`), the toolbar (it now places / screws like the panel) and the saved `place:<key>@<place>` step. The pre-placement choice itself is not persisted (a reload puts the part down; the placed step is). Unit tests for targets/guide/saved step; browser run still to do.
- **Radiator and fans (notes 10, 16).** `placeRadiator` no longer moves any fan by itself: fans in the way are refused (`fanInTheWay`); the case's own fans move through the learner's own saved step `fans:<cooler>` (`clearRadiatorFans`, a new `clearFans` cooler step with robot line, EN/AR); a fan the learner fitted is never moved. Only replaying an old `rad:` step still moves the case's own fans, explicitly (`migrate`). The practice build's second case fan is now the rear one (Corsair 4000D AIRFLOW), so only the front fan moves. Old plan saves: a `place:fanN` without a chosen place replays at the plan's default, now front 2 rather than front 3 (documented, tested, nothing dropped).
- **Fan banks (note 12).** Documented capacity (3 x 120 or 2 x 140 mm at the front; Corsair QSG, Fractal North page) is what the model offers; the mixed row is described as an unmodelled layout, not a manufacturer prohibition. The rear fan of the 4000D overlaps the board's I/O cover in the schematic geometry (pre-existing approximation, visible now that a case fan is supplied there); the liquid-cooler scene test no longer includes it.
- **Orientation (notes 8, 14).** Both PSU fan directions and both fan airflows fit; the engine only requires a choice; `simpleOrientationAdvice` gives the usual direction. `screwed.mjs` updated accordingly (not re-run in this packet).
- `aio.mjs` still assumes the radiator step moves the fans: it needs the new `clearFans` click before its radiator step (not yet updated; browser matrix deferred to the final gates).
- Verified this packet: `npm run type-check` and `check:messages` pass; `npx vitest run apps/web packages`: 83 files, 1074 passed, 21 skipped (database/provider integration, unconfigured), final run. No browser or build run in this packet.

## Assembly completion — Stage 8 and Stage 9 packet (2026-11-26, branch `feat/assembly-completion`)

Not a completion claim; Stage 10–11 and every browser/visual gate (EN/AR, desktop and 430 px, production build) are still open.
- **Slot covers one at a time (Stage 8).** The case's covers are separate engine mechanisms `slot-covers:1`, `slot-covers:2` (counted from the first x16 slot; `RetentionSpec.openings`, `slotCoverIds` in `@ytl/contracts`). The card is refused until every cover its bracket needs is out (the message names the cover); a cover cannot go back while a card is in. The bare `slot-covers` step (every cover at once) and `fasten:`/`unfasten:` stay only to replay old saves and for `installSimplePart`; no control reaches them. The scene (`scene/mechanisms.ts`) draws each cover's gap; `slot-covers.test.ts` pins it.
- **Old raw builds (review note 6).** A raw `PCBuildState` with only the old `mechanisms['slot-covers']='open'` is read as both covers out; a cover's own state wins over it (`slotCoverOpen` in `@ytl/contracts`, used by the engine, adapter and scene). Regressions start from such a raw state (`hands.test.ts`, `slot-covers.test.ts`).
- **Robot targets per phase (review note 7).** `guideFocus` points at the actual rear cover (`solid` target with `slice`, no camera move), then the slot's own latch solid, the slot while aligning, and the card for its bracket screws (`gpuTargets`; `hands.test.ts`). The scene's screenshot of this is not taken yet.
- **Bracket screws one at a time.** The GPU panel, toolbar and robot use the same `screwSimplePart`/`unscrewSimplePart` as the board, PSU and fans (`screw:gpu:<n>`, `unscrew:gpu`), through the existing double-click gate; the card is installed only when every screw is in, and cannot be lifted while one remains. Undo takes back one screw. Tests: `hands.test.ts` (covers, rejection order, screws, replay, old whole-card save, toolbar sequence).
- **Sources and approximation (honest).** ASUS's pages for the catalog cards give slot thickness (2 to 3.6) but, in what was searched this packet (ROG Strix RTX 4090 and Dual RTX 4060 pages and ASUS's installation FAQ 1047391), not the number of rear bracket openings or bracket screws; the cases' manuals do not say how each cover is fixed. The lab therefore keeps its earlier schematic of **two covers** per card (`SLOT_COVERS.openings`) and the existing two bracket screws, and labels it so. Slot thickness is **not** used to derive either count. Unknown: real opening/screw count per card model and how each case fixes its covers (one release-and-remove step per cover is modelled; no per-cover fastener).
- **Case's own fans are selectable parts (Stage 9).** `suppliedFanSpecs` makes `sfan1`, `sfan2` (instance IDs unchanged, e.g. `fan-9`) in the legacy and planned models (`alternatives`, so they are never required: removing one does not change progress or startup; their leads need the fan fitted). They are listed beside the other parts, labelled "supplied", can be picked by chip or by clicking the fan in the scene, and take the same steps as a fan the learner chose: unplug the lead, one screw per click, lift, choose another valid place (engine bank/size rules apply), airflow, place, screws.
- **No automatic fan moves.** A radiator in the way is refused (`fanInTheWay`); the cooler's next step is `clearFans` for the first fan in the way, which only selects that fan and names it in the robot line. `clearRadiatorFans` / `fans:<key>` / `rad:` (which move the case's fans) remain only for old-save replay and whole-fit (`installCoolerWhole`); `aio.mjs` now takes the fan out first (not run).
- **Rear fan and I/O.** Cause: the generator centred the rear fan in the chamber, so its frame began 4 mm (4000D) to 12 mm (Fractal) inside the board's rear I/O stack. `caseGeometry` now starts the rear fan beyond tray + 48 mm (dimensions unchanged; assets regenerated). `liquid-cooler.test.ts` now includes the rear fan in the clearance check (no blanket exclusion) and `visual.test.ts` pins the rule for every case. A representative screenshot is still to be saved in the final gates.
- Verified this packet: `npm run type-check`, `npm run check:messages`, `npx vitest run apps/web packages` (84 files, 1089 passed, 21 skipped: database/provider integration; Codex's saved carried-board probe also passes). **Not run:** production build, any browser acceptance (`aio.mjs`, `screwed.mjs`), screenshots.

## Concise-code refactor — locally reviewed and checked (2026-11-25)

Owner requests concise, readable code for the current project and future projects. Claude implements;
Codex supervises and reviews. Branch `refactor/concise-code` starts at `2f9ba78`.

**Status as of 2026-11-25.** The second pass (below) is complete locally: Codex's independent review found no
actionable issue. Checks: `npm run type-check`, `npm run check:messages` and the focused Vitest command below
(72 files, 948 passed, 21 skipped for the unconfigured database/provider) passed, and the production `npm run build`
passed. Codex confirmed the total against `2f9ba78`: 21 production TS/TSX files, +125/−227 = net 102 fewer lines
(helpers included); `SimplePcLab.tsx` went from 1791 to 1725 lines. A local production server was restarted on port 3001.
**Verification of `606dc4e` (2026-11-25, production build `npm run build`, local server port 3001, software-GL Chrome, fresh
test-browser storage).** `npm run type-check`, `npm run check:messages` and `npm run build` exit 0. Vitest `apps/web packages`:
82 files, 1051 passed, 21 skipped (database/provider integration, unconfigured). Browser acceptance, all passed with no page
errors: `cooling.mjs` 27/27 in en, ar, en at 430 px and ar at 430 px (frame, screws, undo, reload, double click, cooler removal,
then the optional contact-frame removal and original-ILM refit, camera unchanged); `aio.mjs` 13/13 en and ar (old-format save
migrates); `cpu-ram-click.mjs` 9/9; `m2.mjs` 31/31. The earlier interrupted run was a harness defect: the script's locator matched
the cooler's own "Tighten frame screw" refit step as well as the optional removal button; the committed locator targets only
the optional removal buttons (the optional step is by design not the cooler's next step). **Not verified:** the deployed preview
(Vercel status `success` for `606dc4e`, dashboard link only; the dashboard needs a Vercel login, so no hostname was obtained or
opened); looks of the 3D scene beyond one canvas-pixel comparison (the picture changes when the socket frame comes off, 4 runs; no screenshots were saved or reviewed);
touch hardware; planner Add/Remove and storage-device removal were covered by unit tests only, not re-run in the browser this
pass; retention-ring/AMD coolers are engine-only (not reachable in the planner). The branch is committed and pushed
(`origin/refactor/concise-code` = `606dc4e` at the start of this pass). No merge into `main` and no production deploy
without the owner's approval.

**Contact-frame removal repair (2026-11-25, on top of `4c1b333`).** *Root cause: product and harness, both.* Product: after
the first frame screw was loosened the cooler's own next fitting step ("Tighten frame screw 1") became the primary toolbar action,
the panel's main button and the robot's line, while removal stayed a side button; so the learner who had chosen removal was
steered back to tightening (evidence: a diagnostic run printed the "Tighten" button twice beside "Loosen frame screw 3 of 4").
Engine states cannot tell loosening from fitting (both are "1"), so the direction is read from the saved steps:
`mountingDismantling(history)` (`cooler-assembly.ts`) is true when the last saved step on the board's frame/ILM removed something
(fewer screw turns than before, frame lifted, original ILM back). While it is true and `nextMountingRemoval` has a step, the toolbar,
the cooler panel and the robot (select and welcome-back lines, through `companionSay(..., dismantling)`) lead with that removal
step; the fitting step stays as a separate, labelled alternative ("Fit a cooler instead"). Any fitting step flips it back; Undo
and reload recompute it from the saved steps. No new mode, no second state machine, no engine change. Both groups are `role="group"`
with accessible names (`hands.mountingGroup`, `hands.refitGroup`, en/ar) so browser tests find them semantically. Harness: the
earlier locator matched by words; the committed script now scopes to those groups and asserts that the primary action equals the
removal button, the robot line, the fitting alternative, undo and reload part-way, that the frame is offered only when every frame
screw is out, and one history step per click. A first rewrite asserted "no frame-screw marks in the scene" for removed screws, but
the scene draws a removed screw as an empty hole; it now asserts all four are "empty" (assertion corrected, not weakened).
Regression test: `cooler.test.ts` "once the learner chooses removal…" (red first: `mountingDismantling is not a function`, then green).
**Results on the final production build:** `npm run type-check`, `npm run check:messages`, `npm run build` exit 0; Vitest
`apps/web packages` 82 files, 1052 passed, 21 skipped; `cooling.mjs` 40/40 in en, ar, en 430 px and ar 430 px; `aio.mjs` 13/13 en and
ar; `cpu-ram-click.mjs` 9/9; `m2.mjs` 31/31 (run with an unrecognised locale argument, so in English). Planner Add/Remove was
not re-run in the browser this pass. The deployed preview is still unverified (Vercel status only; dashboard needs a login).

### History — first checkpoint (`81bfb14`)

- Claude's partial changes reuse part/cable/first-attachment lookups and storage validation/errors,
  and remove verified unused imports/constants. Net production change so far: 58 added, 75 removed
  across 17 TypeScript files (17 fewer lines); this is not the completed refactor.
- Codex verified this checkpoint: 68 test files, 905 tests passed, no failures/skips; type checking,
  translation parity, and production build passed. No browser/visual verification was performed.
- Future guidance is in project `CLAUDE.md` and user-level `~/.claude/CLAUDE.md` on this machine.
  Reduce real duplication; preserve behavior, educational steps, validation, security, data, and tests.
- Second pass (Claude, uncommitted on top of `81bfb14`; since reviewed by Codex and built — see status above):
  - `SimplePcLab`: removed the unreachable `HandsPanel` tail (the four `handKind` branches keep their plain-function
    calls); `GpuHands` now uses `holdKeys` (identical key map for a GPU: Q/E flip, arrows nudge, Enter lowers);
    the existing `handsOff()` replaces the repeated `lockedOn || (mode === "fault" && …)` guards and `disabled`
    expressions; one `commit(state, step)` helper replaces nine copies of "fault state, else saved step" (`keepHand`
    uses it; order of state updates, null-fault handling and one saved step per action are unchanged).
  - Removed unused exports `withHardware`/`withRadiator`/`withRadiatorScrews` (no users) and the provider
    compatibility re-export in `tutor/anthropic.ts`; the root layout now imports `providers` directly.
  - `lib/storage/validation.ts` now holds the shared `notFound`, `conflict` and `toStoreError(error, "project" | "progress")`
    next to `corruptRecord`/`invalid`; both guest and account stores use them. Codes and message strings are identical
    (the progress repository's corrupt-record message is built by `corruptRecord` with the same text). Not in
    `packages/contracts`; no schema, migration, SQL or sandbox change. New `lib/storage/store-errors.test.ts` pins the
    messages, error identity pass-through, SQLSTATE 22/23 mapping, the "unavailable" wording per database and non-Error inputs.
  - Left unchanged on purpose: role-specific attachment `.find` (not `firstAttachment`), `attachmentOf`'s lenient
    unknown-key lookup, non-equivalent validators, and the distinct `"the saved progress did not read back…"` message.
  - Measured against `2f9ba78` (`git diff --numstat`, production TypeScript, 21 files incl. the shared helpers in
    `validation.ts`): 125 added, 227 removed = 102 fewer lines. Tests: +57 (new file). Docs: this section plus `CLAUDE.md`.
  - Checks run: `npm run type-check`, `npm run check:messages` passed; vitest on packages, `apps/web/components`,
    `lib/targets`, `lib/interaction`, `lib/storage`, `lib/server/tutor`, `lib/server/db`: 72 files, 948 passed, 21 skipped
    (PostgreSQL integration needs `TEST_DATABASE_URL`; the real AI call needs a provider) — so the database error
    mapping is covered by the new unit test, not by a live database. At the time of writing the build, browser/visual
    checks and preview deployment had not been run (the build has since passed; the other two still have not been).

## Latest work: Stage 4 — CPU cooling + PC-section isolation (branch `feat/stage4-cooling`, 2026-11-23)

Started from `feat/stage3-m2-storage` at `f2f78af`. Not merged, not deployed to production. Plan:
`docs/superpowers/plans/2026-11-22-stage4-cpu-cooling.md`; ledger (git-ignored) `.superpowers/sdd/2026-11-22-stage4-cpu-cooling/progress.md`.
Superpowers skills actually invoked: writing-plans, executing-plans, test-driven-development,
systematic-debugging, verification-before-completion. Final review: self-review (no subagents were requested).

**Behaviour.** A cooler is fitted and removed one documented step per click (toolbar, cooler panel, robot and
resume all read the same `nextCoolerStep` / `nextCoolerRemoval`; there is no "install the whole cooler" button or
one-click cooler swap — taking the other cooler off first is required). Contact-frame coolers (Freezer 36, Liquid
Freezer III 240/280, LGA1700): backplate support (padding board-outside-case / tape, the learner's choice) → socket
lever up → load plate open → the board's own frame (ILM) taken off → contact frame placed → 4 frame screws engaged by
hand, then tightened across the frame → paste/film (film only where the catalog says one exists; pre-applied paste
respected) → cooler body placed → its two screws engaged then tightened → (AIO) small VRM fan; the radiator needs the
board in the case, then 8 radiator screws, one per click. Retention-ring coolers (Freezer 7 X): ring, mounting
position matching the socket, 4 push pins. Removal is the reverse (AIO radiator first, then the body's screws loosened
and out, then lift). Electrical connections stay a separate stage (robot: "its cables come later"). Undo is distinct
from physical removal. Old saves migrate in place (`migrateCoolerSteps`): documented prerequisite steps are inserted before
`place:<cooler>`; version-3 whole-part saves still load (checked in a browser).

**3D scene (reads engine state only).** `scene/cooler-hardware.ts` (`coolerHardwareDraw`) + `SocketMechanism.tsx`:
with the board's frame removed the plate, lever and tab disappear and four empty screw holes appear at the corners;
the contact frame appears when placed; each frame/body screw is drawn empty / engaged (standing up) / tight (flat);
retention ring and pins; the backplate support under the board. Screw 0 and 2 are opposite corners — the same
indices the controls and the robot use. Reload and undo draw the same picture (checked in a browser through the scene's
read-only `window.__ytlHardware`). The AIO radiator and its fans use the existing scene; the radiator's own screws
use the existing fastener markers.

**Hardware references (ARCTIC support pages and spec sheets, read into the catalog's `sources`).**
support.arctic.de/freezer-36; support.arctic.de/liquid-freezer-III-240-A-RGB and /liquid-freezer-III-280 (manuals and
spec sheets); support.arctic.de/freezer7xr3 + Spec_Sheet_Freezer_7X_EN.pdf. No compound name or paste quantity is
asserted; the unverified fields are listed in each entry's `unverifiedFields`; those entries are `partially_verified`.

**Isolation (`PcBuilder.tsx`).** `SimplePcLab` is loaded with `next/dynamic` (`ssr:false`) only when assembly starts or
resumes; the planner needs only the catalog, plan and saved-state code. The 3D scene was already a separate
dynamic chunk. Same origin, same storage keys, same `/pc` URL and `?practice=1`/`?advanced=1`. Measured with
`docs/handoff/2026-11-23/acceptance/perf.mjs` (production build, Chrome with software GL, fresh context per page):
| | before | after |
|---|---|---|
| home JS | 901 KB | 901 KB (unchanged) |
| /pc planner JS | 1429 KB | 1227 KB (−202 KB) |
| assembly started JS | 2451 KB | 2455 KB (+4 KB) |
| WebGL chunk on home / planner | none / none | none / none |
| enter/exit assembly ×3 | 1 canvas each, 0 new requests | same |
| rAF callbacks per 3 s idle in assembly | 180 | 181 |
Not measured: CPU/GPU/memory use. The idle frame rate is the scene's own attention pulses and spinning fans
(`frameloop="demand"` is already used and re-requests frames while those animate); nothing was changed or reduced there.

**Verification actually run on the final code.**
- `npx vitest run packages apps/web/components apps/web/lib/targets apps/web/lib/interaction` → 66 files, 852 tests passed, 0 skipped.
- `npx tsc --noEmit -p apps/web` → 0 errors. `npm run check:messages` → en/ar keys match.
- `npm run build` → compiled (Next 16.4.6 Turbopack); `apps/web/next-env.d.ts` reverted.
- Browser (Playwright + Chrome, production build on 127.0.0.1:3001, **software GL**, mouse clicks):
  `acceptance/cooling.mjs` (Freezer 36 on TUF Z790, planned gaming build) EN 1440 22/22, AR 1440 22/22, EN 430 22/22;
  `acceptance/aio.mjs` (Liquid Freezer III 280, practice build seeded from a version-3 save) EN 13/13, AR 13/13;
  Stage 3 regressions on the final build: `cpu-ram-click.mjs` EN 9/9, `m2.mjs` EN 31/31.
  They cover: scene hardware per step, one step per click, double click, wrong order never auto-corrected, reload mid-frame
  and mid-flow, undo, removal, camera unchanged, no page errors. The pixel comparison of the canvas is skipped (printed
  as SKIP, not counted) when the software-GL canvas cannot be captured.
- Defects found and fixed during verification: robot said "tap the highlighted place" when a cooler was selected
  (now names the cooler step); the scene looked for a cooler by `hardware` and so drew no body screws until the first screw;
  the cooler panel's script assumptions (several were my test's, not the page's).

**Not verified / limits.** Touch hardware, a physical device and the protected Vercel preview were not tested by me.
Arabic was checked for the air cooler and the AIO at desktop width; the 430 px run was English only and covered the air cooler only. Mid-air
radiator/fan scene states use the existing meshes (no new radiator-screw 3D markers beyond the existing fastener
markers). Positions of the frame screws, ring, pins and backplate are schematic (educational approximation, not the
manufacturers' drawings). AMD sockets are not modelled for these coolers. ~~ILM refit/frame removal exist in the
engine but no page control offers them.~~ (fixed in the review corrections below). Repeated enter/exit was counted for canvases and requests only; heap and GPU
memory across cycles were not measured. ~~The practice-build tile still says the liquid cooler goes "after the board is in
the case"~~ (fixed below). The full `npm test` run hangs in this environment on
the execution-runner tests (also on the base worktree); the targeted gate above is what was run.

### Stage 4 review corrections (Codex review of `5fe68ca`, 2026-11-23)

**1. CPU removal dead end after a contact-frame cooler came off.** The body's removal leaves the board's contact frame
tight over the CPU (the engine refuses `unmount_part` on the CPU while `frame === "placed"`), and no page control
offered the frame's screws, the frame itself or the original ILM, so the CPU could not be lifted from the UI. Fix:
- `cooler-assembly.ts`: `nextMountingRemoval(state)` / `applyMountingStep` / `mountingStepHistory`. Order: frame screws
  loosened across (each the opposite of the last, as the engine's `screwStep` requires), then taken out, then the frame
  off (`hw:motherboard:frame:`), then the original ILM back (`hw:motherboard:ilm:`). Each is one existing engine
  `set_hardware` action with the engine's own guards; nothing bypasses retention. Null while any cooler body is on the
  socket, so radiator/body removal stays separate and first.
- **Optional, never forced:** it is not part of `nextCoolerRemoval` and never the toolbar's next step. With the body
  off the cooler's own next step is still a refit on the tight frame (clean → paste …); the frame is reusable for
  either cooler. The page shows it as a secondary button under "Optional: the contact frame can stay for the next cooler…"
  in the cooler panel, and in the CPU panel ("The cooler's contact frame holds the CPU…") when the frame is on, or
  ("The original socket frame is off…") when only the ILM is still off.
- The CPU is never lifted for the learner: after the frame is off the CPU panel's existing "Lift out" appears (it is
  hidden while the frame is on); after the ILM is back the existing "Close plate" / lock lever retain it again.
- `click-assembly.ts` `nextHandStep`: with the ILM off on an LGA socket it no longer offers "close the plate" for a
  seated CPU (the engine always refused it); toolbar, scene click and robot share this.
- Same click-only step gate (`takeStep`), saved steps (undo pops them; reload replays them), no camera call, backplate
  support untouched (the engine still refuses removing it before the frame is tight).
- Spoken lines (en/ar): `companion.cooler.frameScrewLoosen|frameScrewOut|frameOff|cpuFree|ilmRefit|ilmBack`; panel
  text: `hands.mountingOptional|frameHoldsCpu|ilmOff`.
- Retention ring (Freezer 7 X): checked, no equivalent dead end. The ring and pins are the cooler's own hardware and
  the engine does not hold the CPU by them; with the body off the CPU's plate/lever open and the CPU lifts. Unchanged.

**2. `simplePc.partNotes.aio`** (en/ar) now reads "280 mm · block on the bench, radiator once the board is in the
case" / «280 مم · البلوك على الطاولة، والرادياتير بعد ما اللوحة تدخل الكيس», matching `simpleBlock` (owner decision 15).
README's cooling bullets were then corrected in the documentation closeout (below): no one-click swap; fitting and
removal are step by step; the AIO block may be prepared on the bench while the radiator waits for mounting in the case.

**Tests (`apps/web/components/pc/cooler.test.ts`).** New block "the contact frame after its cooler is off": frame blocks
CPU lift before; optional (cooler's next step still a refit); exact loosen-across/out/frame/ILM order and saved
strings; CPU stays until lifted and lifts only with the frame off; plate/lever close and retain after ILM refit; plate
refused and not offered by `nextHandStep` while ILM off; recovery from partial loosening and from frame-off/CPU-lifted;
undo step by step and JSON reload replay of the whole flow and of a half-dismantled frame; en/ar lines exist; ring
cooler has no dead end. Plus a part-note test. Watched failing first (missing functions; `nextHandStep` offering the
plate). Fixed a tautological assertion (`c.key !== "cpuFan" || true`) in "nothing about wiring changes": it now
compares the build's cables with the CPU-only build and checks no lead is connected.

**Verification actually run.** `npx vitest run` (whole suite, completed this time): first run 84 files, 1103 passed,
34 skipped (Java runner and PostgreSQL integration tests, environment-gated), 0 failed. After a final one-line type fix
in `SimplePcLab.tsx` the whole suite ran again: 1102 passed, 1 failed — `services/runner/src/runner.test.ts` "stops an
infinite loop at the time limit" (timing; untouched by this work), which then passed alone (26/26); `npx vitest run
apps/web/components packages` → 51 files, 602 passed. **Not run in that pass:** `tsc --noEmit` and
`scripts/check-messages.mjs` — both were blocked by this session's command-approval layer (run later in the separate
Codex pass below).
**Browser verification of the new controls is pending:** no browser automation was run in that session, and nothing
here claims live UI verification (panel layout, en/ar wording on screen, the scene drawing the frame/ILM states after
these steps).

**Final Codex review pass (separate, independent; run after the fixes above).** These results are additional to, and do
not replace, the results above (including the original 852-test targeted run and the timing-test failure history).
- `npx vitest run packages apps/web/components apps/web/lib/targets apps/web/lib/interaction` → 66 files, 864 tests
  passed, 0 failed, 0 skipped.
- `npm run type-check` → passed.
- `npm run check:messages` → passed.
- Production build with `SWC_NATIVE_BINDING_CACHE=/private/tmp/talal-review-swc` → passed.
- **No browser verification was performed by Codex.** Browser verification of the new contact-frame/ILM controls
  (panel layout, en/ar wording on screen, scene drawing of the frame/ILM states) remains pending; the earlier
  `acceptance/cooling.mjs` and `acceptance/aio.mjs` results predate these controls.
- **Updated acceptance scenario not browser-run by Codex.** `docs/handoff/2026-11-23/acceptance/cooling.mjs` gained a
  mounting-removal block (frame screws loosened, out, frame off, original ILM back: exactly 10 one-step clicks). Its
  `mount` locator was first matched by button label, which after the frame is off can match both the primary
  "Place contact frame" and the secondary "Refit original ILM" button (count 2, loop stops at 9). It is now scoped to
  the optional secondary button in the cooler panel (`[class*=partOptions] [class*=hands] button[class*=cancel]`); the
  assertions are unchanged. Codex did not run this script or any browser automation after the edit, so neither the
  scoped locator nor the 10-step result is verified.

**Documentation closeout.** `PROJECT_HANDOFF.md` updated with the Codex pass; `README.md` cooling bullets corrected
(no one-click swap; step-by-step fitting and removal; AIO block prepared on the bench, radiator mounted once the board is
in the case). No code, test or acceptance-script changes in this closeout.

## Latest work: Stage 3 — M.2 storage (branch `feat/stage3-m2-storage`, 2026-11-21)

Started from `feat/click-assembly-toolbar` at `2ecd636`. Not merged, not deployed to production.
Plan: `docs/superpowers/plans/2026-11-21-stage3-m2-storage.md`; roadmap for stages 3–11:
`docs/superpowers/plans/2026-11-21-assembly-stages-roadmap.md`.

**Behaviour.** The learner picks the drive, chooses an M.2 slot by clicking it (in the view or with
the slot buttons above it; no slot is suggested), then takes one documented step per click: loosen
the heatsink's screws, lift it off, fit the screw stand or turn the Q-Latch open, turn the drive if it
is reversed (refused, never corrected), tilt it up, insert it at an angle, press it flat, turn the
Q-Latch or screw it down, peel the pad film, refit the heatsink, tighten its screws. A bare slot skips
the heatsink. The drive counts as installed only when held down and its heatsink is back and screwed.
Removal is the reverse in the M.2 panel (heatsink off, latch open or screw out — the drive rises —
lift it out). The robot's line comes from the same next step (naming the slot), on every action and
after a reload. Double clicks take one step. Enter = next step, T = tilt. Old saves migrate in place.

**Hardware (verified from each board's own documents).**
| Board | Heatsinks | Retention | Source |
|---|---|---|---|
| TUF GAMING Z790-PLUS WIFI | over M.2_1; over M.2_3 + M.2_4 (2 screws each); M.2_2 bare | Q-Latch (pre-installed at 2280); M.2_4 short drives: screw stand + screw | E21279 p. 1-11, pp. 2-7 to 2-12; official top photo |
| TUF GAMING Z790-PLUS WIFI D4 | same, checked on its own photo | same | E20581 pp. 2-7 to 2-12; official top photo |
| PRIME B760M-A WIFI | over M.2_1 (2 screws); M.2_2 bare | screw stand + one screw (the entry no longer borrows the TUF Q-Latch) | E21693 pp. 1-2, 1-14 |
All three: pad film peeled before refitting; a screw package for M.2 is in the box. No M.2 slot-sharing
rule is documented in these manuals, so none is applied.

**Approximations.** Insertion angle 15–35° (manuals draw it without a number; the lab tilts to 25°).
Rubber pad (single/double-sided drives) is optional and not modelled. The M.2_4 short-drive screw stand
is catalog data only (the only M.2 drive offered, the 990 PRO 1TB, is 2280). Proportions are schematic.

**Verification of `9866a99` (local production build, Chrome with SwiftShader, 2026-11-21).**
These are the original results for the code at `9866a99`; they predate the review corrections below.
- `npm test`: 1015 passed, 0 failed, 34 skipped (no AI provider, no JDK, no `TEST_DATABASE_URL`; not counted).
- `npm run type-check`, `npm run check:messages`, `npm run build`: passed.
- `docs/handoff/2026-11-21/acceptance/m2.mjs`: EN 1440 31/31, AR 1440 31/31, EN 430 31/31 (slot clicked
  in the 3D view, double click, wrong turn refused, reload in hand and resting, undo, removal, camera
  unchanged, no page errors).
- `docs/handoff/2026-11-21/acceptance/cpu-ram-click.mjs` (CPU and RAM through the new toolbar): EN 9/9, AR 9/9.
- The Phase 2 scripts in `docs/handoff/2026-11-20/acceptance/` drive the old drag UI and stop early
  (close-up button and drag handle moved by the click-toolbar change). They fail identically on a build
  of the base `2ecd636`, so this is not a Stage 3 regression; they need rewriting for the click UI.
- Not verified: the Vercel preview of this branch (login required), physical touch devices.

**Review corrections after `9866a99` (2026-11-21).** Made after the verification above and committed
in the commit that follows `9866a99` on this branch; the browser results above do not cover them.
1. *One step at a time from every input.* A shared step gate (`createStepGate` in `click-assembly.ts`)
   now guards every hand step — view clicks, toolbar, panel buttons, Enter and T — not only the toolbar.
   Calls nested inside the same input count as one step. Selecting, turning/nudging and the camera are
   never held back.
2. *Clicking another M.2 slot moves the hand, it does not take a step.* All M.2 slots aim to the
   connector centre `[0, 0]`, so the old "same offset = same place" test treated a click on M.2_2 while
   over M.2_1 as the next step on M.2_1. `aimClick`/`sameAim` now compare the slot too: a click on another
   slot only moves the drive there (turn and tilt kept, build unchanged); a click on the slot it is over
   is the next step there. A move arms the gate so a double click on a slot is not also a step.
3. *Taking an installed M.2 out keeps it over its own slot.* `handLift` used the generic pickup pose for
   M.2 (180°, `[4, 0]`, no slot, no tilt), so the scene fell back to the plan's default slot and the drive
   jumped and reversed (e.g. out of M.2_3/M.2_4 it appeared at M.2_1). `m2LiftPose` now reads the source
   slot from the drive's attachment *before* removal and holds it over that same connector, at the
   installed turn (0°, the only one its key accepts) and the 25° insertion tilt. No other slot is chosen
   and nothing is turned for the learner. The pose is saved with the progress and restored on reload.
   CPU and RAM removal are unchanged.
4. *Guidance names the source slot.* After an M.2 removal the robot said "Out and back on the bench",
   which was wrong. New line `hands.m2Lifted` (EN/AR): "Out of {slot} and in your hand, still at its
   angle over that slot." After a reload, `resume.m2Over` names the same slot (tested for M.2_3/M.2_4).

Checks for these corrections (local, no browser), in order:
- Codex review pass on corrections 1–2: 91 focused tests and the type check passed.
- Claude pass on corrections 3–4: `npx vitest run apps/web/components/pc` — 23 files, 230 passed,
  0 failed, 0 skipped (includes the new M.2_3/M.2_4 removal and save/reload tests in
  `click-assembly.test.ts`, 32 tests). `npm run type-check` and `npm run check:messages` passed.
  The full `npm test` and `npm run build` were not run in that pass.
- Codex final check of the final code, after all removal fixes: `npm test` (run with escalated
  permission so the suite could start its local test server) — 80 files passed, 1031 tests passed,
  0 failed, 34 skipped (skipped tests are not counted as passes). Production build
  (`npm run build` with `SWC_NATIVE_BINDING_CACHE=/private/tmp/talal-review-swc`) passed. Earlier in
  the Codex review, `npm run type-check` and `npm run check:messages` also passed.
- **Not browser-tested.** No browser automation or visual check was used for these corrections, in any
  pass; the acceptance scripts above were not re-run. The removal pose in the 3D view, the new robot
  line and the step gate in a real browser still need checking.

**Next.** Owner review of these corrections and a browser check of them; then Stage 4 (cooling) per
the roadmap.

## Earlier: click-based assembly and top controls

The owner's latest instruction replaces mandatory part dragging with click/tap placement, and moves
assembly controls, guide switches and RGB above the 3D scene. Current work is on
`feat/click-assembly-toolbar`, based on `4096981` (the resume-message fix). The older status sections
below describe the earlier Phase 2 handoff; this section records the subsequent UI change.

- Select a keyed part, click its real mounting target (or a named RAM slot button), turn it if needed,
  and perform the validated next action. Aiming preserves rotation; each action still advances only
  one mechanical step. Occupied slots, closed mechanisms and incorrect orientation remain checked.
- Part dragging is no longer enabled on the single-PC page. Camera dragging remains available;
  camera drags do not count as part/target/mechanism clicks. Keyboard controls remain available.
- Undo, rotation, next action, slot choices and guide/RGB switches are above the scene. Detailed part
  and cable controls are in an above-scene disclosure, automatically open for preparation/cables;
  selection lists remain beside the scene. There is no duplicate action panel below the lists.
- Target selection no longer automatically focuses or restores the camera in the single-PC lab.
  Explicit Centre, Zoom and Close-up remain available. Materials and 3D assets were not changed.
- Final focused checks run by Codex: 57 tests passed across click assembly, tap discrimination,
  companion, RAM and hands; TypeScript and message parity passed; production build passed.
  The earlier implementation pass also ran the full suite (979 passed, 34 skipped), before the final
  disclosure/layout review corrections. Skipped tests are not counted as passes.
- Browser/visual acceptance of this UI change is pending: the supported computer-use tools were
  unavailable. Do not describe the new click flow or responsive layout as browser-verified yet.
- Keep existing saves and the old cloud conversation. Browser progress has not been exported.
  Do not merge to main, deploy production, or begin a new hardware phase without owner approval.

This file is the starting point for continuing the work in a local Claude Code session.
Read it together with `docs/DECISIONS.md`, `docs/REQUIREMENTS.md`, `docs/PC_GUIDE.md`,
`docs/PC_PLANNER.md` and `docs/CATALOG.md`. (`docs/HANDOFF.md` is older, from 2026-11-06.)

## 1. Project

A bilingual (English/Arabic) learning website ("Your Tech Lab"). It has a learning homepage, a
programming area, and a 3D PC assembly lab: plan a build, then assemble it in a 3D scene with a
guide robot. The current development track is **realistic, direct in-scene part handling**, done
in phases:

- Phase 1: CPU.
- Phase 2: RAM.
- Later phases, not started: the next part types.

**Repository:** `github.com/talal705/talal-claude`.

**Monorepo layout:**
- `apps/web`: Next.js 16 (Turbopack), next-intl, React Three Fiber.
- `packages/simulation`: PC engine, reducer, visual geometry generator.
- `packages/contracts`: types.
- `content/catalog`: parts catalog with sources.
- `assets/pc`: generated geometry and thumbnails.

**Hosting:** Vercel, existing project, free plan.

## 2. Standing requirements and decisions (summary)

The full list is in `docs/DECISIONS.md`.

**Owner instructions for this work:**
- Do not merge into `main` or deploy to production before the owner reviews.
- Do not force-push.
- Do not disable Vercel preview protection.
- Do not count skipped tests as passed.
- Do not claim local testing proves the deployed preview works.
- Do not purchase, upgrade plans or activate paid services.
- Do not create a separate website or use Netlify.
- Do not add payments.
- Built-in guidance must work without a paid AI provider. Optional AI integration stays server-side; no keys in the browser.
- Do not fabricate specifications. Hardware details come from the exact model's official manufacturer documents. Unverified details are marked as unverified.
- Never claim "everything is complete" while a part is incomplete or unverified.
- No automatic camera moves (decision 14). The robot never moves the camera.
- Motherboard-first assembly (decision 15).
- Keep old saves working.

**Phase-specific rules (CPU, RAM):**
- Interaction happens primarily in the 3D scene: pick up, turn, align, lower, seat, lock.
- Keyboard and panel buttons go through the same checked steps.
- No auto-orient, auto-install or snapping.
- A part that is only resting does not count as installed.
- Undo restores the exact held pose and target.
- The robot stays small, out of the way, and points at the exact feature.

## 3. Branches, commits, URLs

| What | Value |
|---|---|
| Production branch | `main` at `7354c3e` (CPU Phase 1 + fixes; merged and verified on 2026-11-20) |
| Production URL | https://talal-claude.vercel.app/ (PC lab at `/pc`) |
| Current work branch | `phase2-ram-direct` (RAM Phase 2; **awaiting owner review, not merged**) |
| Phase 2 commits | `f041ab1`, `cb7b442`, `335f102` (review fixes), then the handoff commit that adds this file |
| Branch preview | https://talal-claude-git-phase2-ram-direct-talal705.vercel.app/pc (Vercel login required) |
| Backup branch | `backup/2026-11-20-phase2-ram-handoff`, the same commit as the handoff commit |
| Other remote branches | `phase1-cpu-direct` (merged history), `preview/cpu-aio-280` (older preview) |

## 4. Status

### Phase 1: CPU (done, in production)

Implemented:
- Intel LGA load plate: lever, then plate.
- AMD ZIF lever.
- Pick-up, turn and drag in the scene.
- Triangle keying: 90°, 180° and 270° are rejected.
- Lower, seat, lock.
- The protective cover pops off.
- Removal.
- The cooler blocks the lever.
- Undo restores the exact pose.
- Robot lines.
- Reload restores the state.

Verified on production with the built-in browser on 2026-11-20. Logs are in `docs/handoff/2026-11-20/`.

### Phase 2: RAM (implemented, awaiting review)

Implemented:
- Real DIMM slots with keys, and modules with a real notch gap and end cut-outs.
- Clips operated in the scene, per board.
- A module is chosen by where it is held; no default slot.
- Checks: closed clips, reversed notch, misalignment (1.5 mm, educational), occupied slot, wrong generation (engine message names both generations).
- Resting is not installed. "Press home" closes the clips.
- Removal: open the clip(s), lift straight out.
- Saving: pose and slot, undo, reload.
- The manual's recommendation is shown separately and explained, not enforced.
- The robot is placed on screen, clear of features, and points only at visible targets.

Review fixes in `335f102`:
- **Slot identity:** heading, status, clip buttons, highlight, robot and close-up all use the actual slot.
- **Robot:** visible in the RAM close-up, including at 430 px width.
- **Clips:** verified from official documents (see section 6).

### What remains (not started)

- Owner review of Phase 2 on the preview.
- After approval: merge `phase2-ram-direct` into `main` through the normal workflow (no force-push), let Vercel deploy, verify production.
- Phase 3, defined by the owner later.

## 5. Known issues and limits

- **Vercel preview protection:** branch previews need a Vercel login. The automation browser is not logged in, so no preview has been verified by automation. Local production builds were used instead. This is stated wherever relevant.
- **Software rendering:** all browser tests ran in Chrome with swiftshader at about 1 frame per second. No real touch device was tested.
- **Tolerances:** the RAM tolerance of 1.5 mm and the collision limits are educational approximations, not physics.
- **Robot occlusion:** while a held module hides the target clip, the robot stops pointing on purpose.
- **Wrong-generation RAM:** the planner blocks it, so it is not reachable in the UI. It is tested at engine level only.
- **TUF GAMING B550-PLUS:** archived and not offered. Its DIMM clips are unverified.
- **H81M-K:** the manual gives no recommended population, so none is modelled.
- **AI tutor:** OpenAI is the selected provider (decision 19), but no key is configured and no live call has been made.
- **`apps/web/AGENTS.md`:** written by `next dev`. Do not commit it.
- **`apps/web/next-env.d.ts`:** a build may modify it. Revert it before committing.

## 6. Hardware references (RAM)

The moving-clip end is taken from ASUS's official top-view product photo of each exact board,
together with the manual drawing.

| Board | Clips | Manual pages | Recommended population |
|---|---|---|---|
| TUF GAMING Z790-PLUS WIFI | One moving clip at the top end; the bottom end is fixed | E21279: p. viii (Q-DIMM), p. 1-5, p. 2-6 | 1 module: A2. 2 modules: A2 + B2. 4 modules: all |
| TUF GAMING Z790-PLUS WIFI D4 | One moving clip at the top end | E20581: p. 1-5, p. 2-6 | 1 module: A2. 2 modules: A2 + B2. 4 modules: all |
| PRIME B760M-A WIFI | One moving clip at the top end | E21693: p. viii, p. 1-12, p. 1-13 | 1 module: A2. 2 modules: A2 + B2. 4 modules: all |
| H81M-K (DDR3, A1 and B1) | One clip at each end | E8601: pp. 1-7 to 1-9 | None given |

The source URLs are in the catalog entries (`content/catalog/motherboards.ts`, `expansion.ts`).
Evidence images: `docs/handoff/2026-11-20/evidence/7-hardware-evidence.png`.

## 7. Setup, run, test

Requires Node.js 22.12 or newer and npm (the repository's lockfile). PostgreSQL is only needed for
the database tests and features (decision 3).

```sh
git clone https://github.com/talal705/talal-claude.git && cd talal-claude
git checkout phase2-ram-direct
npm install
cp .env.example .env.local      # then fill in values locally (never commit)
npm run dev                     # development server
npm run build && npm run start  # production build and server
npm test                        # vitest (unit and integration)
npm run type-check
npm run check:messages          # English and Arabic message keys match
UPDATE_ASSETS=1 npx vitest run packages/simulation/src/pc/visual   # regenerate PC geometry and thumbnails after geometry changes
```

**Browser acceptance scripts** used in this phase are in `docs/handoff/2026-11-20/acceptance/`:
- `ram2.mjs`: RAM on the TUF board.
- `ram-h81.mjs`: the two-clip board.
- `ram-en.mjs`: English checks.
- `ram-narrow.mjs`: 430 px width.
- `cpu-direct.mjs`, `cpu-fixes.mjs`, `cpu-remove.mjs`: CPU regression.

They use Playwright with a local Chrome and take the base URL and locale as arguments, e.g.
`node docs/handoff/2026-11-20/acceptance/ram2.mjs http://127.0.0.1:3001 ar`. They expect a
production build served on that port. `build-local.sh` was specific to the cloud sandbox: it
stubbed Google Fonts, which were blocked there. On a normal machine use `npm run build` and
`npx next start -p 3001` in `apps/web`. Adjust the Chrome path (`/usr/bin/google-chrome`) in the
scripts if needed.

## 8. Environment variable names (no values)

**Database:**
- `DATABASE_URL`
- `TEST_DATABASE_URL`

**App:**
- `NEXT_PUBLIC_APP_URL`
- `SESSION_SECRET`
- `YTL_DEV_PAGES`

**Compiled-language runner:**
- `RUNNER_URL`
- `RUNNER_TOKEN`
- `RUNNER_JAVA_HOME`
- `RUNNER_DOTNET_ROOT`

**AI tutor (optional):**
- `AI_PROVIDER`
- `AI_API_KEY`
- `OPENAI_API_KEY`
- `AI_MODEL`
- `AI_BASE_URL`
- `AI_EFFORT`
- `AI_OPENAI_REASONING_EFFORT`
- `AI_MAX_OUTPUT_TOKENS`
- `AI_MAX_TOKENS_FIELD`
- `AI_RESPONSE_FORMAT`
- `AI_TIMEOUT_MS`
- `AI_REFUSAL_FALLBACK`

**Tooling:**
- `UPDATE_ASSETS`

See `.env.example` for comments. Which of these are set in the Vercel project was **not verified**
from this session.

## 9. Where user data lives

- **PC lab progress** is kept in the learner's browser `localStorage`, per site origin. It is not in Git and not in a database. Keys:
  - `ytl_pc_plan_v1`: the planned build and phase.
  - `ytl_pc_plan_progress_v1`: assembly history and held pose.
  - `ytl_simple_pc_view_v1`: view preferences.
  - `ytl_simple_pc_v1`: older practice build.
  - `ytl_pc_3d` and `ytl_pc_3d_quality`.
  - `ytl_locale` is a cookie.
- **Programming drafts** are also in `localStorage`: `ytl_learning_code_v1`, `ytl_local_challenges` and draft keys.
- **Older guest projects** are in IndexedDB.
- **PostgreSQL** (local, if set up) holds `users`, `projects`, `project_snapshots`, `lesson_progress` and `preferences`.
- **None of this moves with Git.** Browser data is tied to the exact site address: progress made on `talal-claude.vercel.app` will not appear on `localhost`. To carry it, copy those `localStorage` values in the browser's developer tools, then paste them on the new origin.
- This session cannot read the owner's browser or database, so no user data was exported.

## 10. Tests actually run for the final Phase 2 commit (`335f102`)

All on a local production build in Chrome with swiftshader, on 2026-11-20.

| Check | Result |
|---|---|
| Unit tests (vitest) | 897 passed, 0 failed, 94 skipped (not counted as passed) |
| TypeScript (`npm run type-check`) | Passed |
| Messages (`npm run check:messages`) | Passed |
| Production build | Passed |
| Browser, Arabic, TUF board | `ram2.mjs`: 40 of 40 |
| Browser, English, H81M-K | `ram-h81.mjs`: 14 of 14 |
| Browser, English quick check | `ram-en.mjs`: 4 of 4 |
| Browser, 430 px width | `ram-narrow.mjs`: 5 of 5 |
| Browser, CPU regression | `cpu-direct`: 14 of 14. `cpu-fixes`: 13 of 13. `cpu-remove`, including cooler blocking: 7 of 7 |

**Not verified:**
- The deployed branch preview (Vercel login required).
- Real touch devices.
- Vercel environment variables.

## 11. Exact next step (do not start without the owner)

1. Wait for the owner's review of Phase 2 on the preview.
2. If the owner approves, merge `phase2-ram-direct` into `main` through the normal workflow (no force-push).
3. Let Vercel deploy production.
4. Verify `/pc` on https://talal-claude.vercel.app/ for both RAM designs (single clip and two clips) and the CPU regression.
5. Report the URL, commit, results and screenshots.
6. Do not begin Phase 3 until the owner defines it.
