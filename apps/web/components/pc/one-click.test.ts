// One-click installation: one button fits the selected part completely through the engine's own steps, saved as one
// grouped action. A refusal changes nothing; one Undo restores the build from before; cables are never connected.
import { afterEach, describe, expect, it } from "vitest";
import type { PCBuildState } from "@ytl/contracts";
import { applyCoolerStep, coolerStepHistory, nextCoolerStep } from "./cooler-assembly";
import { autoPlace, installPlaces, planConnect, planInstall, type InstallPlan } from "./one-click";
import { planModel, rebaseProgress, snapshotFromHistory, type PlannedBuild } from "./plan-model";
import {
  activateSimpleModel, createSimpleBuild, emptySimpleSnapshot, roleOf, firstAttachment, installSimplePart, lastSimpleAction, LEGACY_MODEL, liftSimplePart, parseSimpleSnapshot, setSimpleMechanism,
  simpleAllPartsIn, simpleBuildFromSnapshot, simplePartInstalled, simplePartOrder, SIMPLE_PARTS, simpleRetention, simpleSlotFilled, slotOf, startSimplePC, undoSimpleStep, unscrewSimplePart, withoutPart, withPart,
  withSimpleStep, withSimpleSteps, endStep, simpleCableConnected, simpleCableMissingParts, simpleCableEnds, simpleCablesFor, simpleEndPlugged, simplePortChoices, type SimpleSnapshot, type SimpleStep,
} from "./simple-model";

afterEach(() => activateSimpleModel(LEGACY_MODEL));

const gaming = (over: Partial<PlannedBuild["parts"]> = {}): PlannedBuild => ({
  version: 1, purpose: "gaming", workload: "1080p",
  parts: {
    case: "corsair-4000d-airflow-black", motherboard: "asus-tuf-gaming-z790-plus-wifi", cpu: "intel-core-i5-14600k", cooler: "arctic-freezer-36", psu: "corsair-rm850x-atx31",
    gpu: "asus-dual-rtx5060-o8g", ram: { id: "corsair-vengeance-rgb-ddr5-6000-32gb-kit", modules: 2 },
    storage: ["samsung-990-pro-1tb", "samsung-870-evo-1tb"], fans: ["arctic-p12-pwm-pst"], ...over,
  },
});
const study: PlannedBuild = { version: 1, purpose: "study", workload: "", parts: { case: "fractal-pop-mini-air-rgb-black-tg", motherboard: "asus-h81m-k", cpu: "intel-core-i5-4590", cooler: "arctic-freezer-7-x", psu: "corsair-rm650e-2025", gpu: null, ram: { id: "corsair-vengeance-lp-ddr3-1600-16gb-kit", modules: 2 }, storage: ["samsung-870-evo-1tb"], fans: [] } };

const ok = (plan: InstallPlan) => { if (!plan.ok) throw new Error(JSON.stringify(plan)); return plan; };
/** Installs with one click per part, saved the way the page saves it. */
function click(snapshot: SimpleSnapshot, key: string, place?: string | null): SimpleSnapshot {
  const state = simpleBuildFromSnapshot(snapshot);
  return withSimpleSteps(snapshot, ok(place === undefined ? planInstall(state, key, undefined, snapshot.history) : planInstall(state, key, place, snapshot.history)).steps);
}
const json = (s: PCBuildState) => JSON.stringify(s);
/** Takes a fitted case fan out by its own steps (four screws, then lifted), as the step-by-step controls do. */
const fanOut = (snapshot: SimpleSnapshot, fan: string): SimpleSnapshot =>
  [...Array<SimpleStep>(4).fill(`unscrew:${fan}`), `lift:${fan}` as SimpleStep].reduce((sn, step) => withSimpleStep(sn, step), snapshot);

describe("one click fits the whole part through the engine's own steps", () => {
  it("CPU: lever and plate open, the CPU lowered turned to its key, plate closed, lever locked; one group, one Undo", () => {
    activateSimpleModel(planModel(gaming()));
    const start = createSimpleBuild();
    const plan = ok(planInstall(start, "cpu"));
    expect(plan.steps[0]).toMatch(/^mech:.*:lever:open$/);
    expect(plan.steps.some((s) => s.startsWith("lower:cpu:0:0:0"))).toBe(true);
    expect(plan.steps.at(-1)).toMatch(/:lever:closed$/);
    expect(simplePartInstalled(plan.state, "cpu")).toBe(true);
    const saved = withSimpleSteps(emptySimpleSnapshot(), plan.steps);
    expect(saved.groups).toEqual([[0, plan.steps.length]]);
    expect(json(simpleBuildFromSnapshot(saved))).toBe(json(plan.state));
    expect(lastSimpleAction(saved)).toEqual(plan.steps);
    const undone = undoSimpleStep(saved)!;
    expect(undone.history).toEqual([]);
    expect(undone.groups).toBeUndefined();
    expect(json(simpleBuildFromSnapshot(undone))).toBe(json(start));
  });

  it("continues a fitting the learner started by hand, without repeating or reversing its steps", () => {
    activateSimpleModel(planModel(gaming()));
    const ret = simpleRetention(createSimpleBuild(), "cpu")!;
    const lever = setSimpleMechanism(createSimpleBuild(), ret.leverId!, "open");
    if (!lever.ok) throw new Error("lever");
    const plan = ok(planInstall(lever.state, "cpu"));
    expect(plan.steps.some((s) => s === `mech:${ret.leverId}:open`)).toBe(false);
    expect(simplePartInstalled(plan.state, "cpu")).toBe(true);
  });

  it("memory goes where the board's manual recommends: the first stick A2, the second B2; clips shut", () => {
    activateSimpleModel(planModel(gaming()));
    let saved = click(emptySimpleSnapshot(), "cpu");
    const state = simpleBuildFromSnapshot(saved);
    expect(autoPlace(state, "ram")).toBe("dimm-a2");
    expect(installPlaces(state, "ram").filter((p) => p.recommended).map((p) => p.id)).toEqual(["dimm-a2"]);
    saved = click(saved, "ram");
    expect(autoPlace(simpleBuildFromSnapshot(saved), "ram2")).toBe("dimm-b2");
    saved = click(saved, "ram2");
    const built = simpleBuildFromSnapshot(saved);
    expect(firstAttachment(built, "ram")?.target.mountPointId).toBe("dimm-a2");
    expect(firstAttachment(built, "ram2")?.target.mountPointId).toBe("dimm-b2");
    expect(simplePartInstalled(built, "ram") && simplePartInstalled(built, "ram2")).toBe(true);
  });

  it("a slot the learner picks is used; a taken one is refused and changes nothing", () => {
    activateSimpleModel(planModel(gaming()));
    const saved = click(emptySimpleSnapshot(), "ram", "dimm-b1");
    const state = simpleBuildFromSnapshot(saved);
    expect(firstAttachment(state, "ram")?.target.mountPointId).toBe("dimm-b1");
    const before = json(state);
    expect(planInstall(state, "ram2", "dimm-b1")).toEqual({ ok: false, reason: "placeTaken", place: "dimm-b1" });
    expect(json(state)).toBe(before);
  });

  it("an M.2 drive: heatsink off, latch, inserted at its angle, pressed flat and held, film, heatsink back and screwed", () => {
    activateSimpleModel(planModel(gaming()));
    const start = createSimpleBuild();
    const m2 = SIMPLE_PARTS.find((p) => /^m2-/.test(p.mount))!.key;
    const plan = ok(planInstall(start, m2));
    expect(plan.place).toBe(SIMPLE_PARTS.find((p) => p.key === m2)!.mount);
    expect(plan.steps.some((s) => /^lower:.*:t25:s/.test(s))).toBe(true);
    expect(plan.steps.at(-1)).toMatch(/:screws:closed$/);
    expect(simplePartInstalled(plan.state, m2)).toBe(true);
  });

  it("a contact-frame cooler on the bench: every documented step, in the fitting direction only", () => {
    activateSimpleModel(planModel(gaming()));
    const saved = click(emptySimpleSnapshot(), "cpu");
    const plan = ok(planInstall(simpleBuildFromSnapshot(saved), "cooler", undefined, saved.history));
    expect(plan.steps).toContain("hw:motherboard:ilm:removed");
    expect(plan.steps).toContain("place:cooler");
    // Fitting direction only: nothing is lifted or unscrewed, and every screw only ever tightens (0 out, 1 engaged, 2 tight).
    expect(plan.steps.some((s) => /^(lift|unscrew|unfasten):/.test(s))).toBe(false);
    for (const prefix of ["hw:motherboard:frame_screws:", "hw:cooler:screws:"]) {
      const values = plan.steps.filter((s) => s.startsWith(prefix)).map((s) => s.slice(prefix.length));
      expect(values.length, prefix).toBeGreaterThan(0);
      values.slice(1).forEach((v, i) => [...v].forEach((c, j) => expect(Number(c)).toBeGreaterThanOrEqual(Number(values[i]![j]))));
    }
    expect(simplePartInstalled(plan.state, "cooler")).toBe(true);
    expect(simplePartInstalled(plan.state, "cpu")).toBe(true);
  });

  it("a retention-ring cooler (Freezer 7 X on the H81M-K) and DDR3 memory", () => {
    activateSimpleModel(planModel(study));
    let saved = click(emptySimpleSnapshot(), "cpu");
    saved = click(saved, "cooler");
    saved = click(saved, "ram");
    expect(simplePartInstalled(simpleBuildFromSnapshot(saved), "cooler")).toBe(true);
    expect(simplePartInstalled(simpleBuildFromSnapshot(saved), "ram")).toBe(true);
  });

  it("board, power supply, card, drive and fan: preparation, placing and every screw; the fan faces the way its place needs", () => {
    activateSimpleModel(planModel(gaming()));
    let saved = emptySimpleSnapshot();
    for (const key of simplePartOrder(createSimpleBuild())) saved = click(saved, key);
    const built = simpleBuildFromSnapshot(saved);
    expect(simpleAllPartsIn(built)).toBe(true);
    expect(saved.history.some((s) => s.startsWith("cable:") || s.startsWith("plug:"))).toBe(false);
    expect(built.cables.every((c) => Object.values(c.ends).every((end) => end?.kind !== "part"))).toBe(true);
    const fan = SIMPLE_PARTS.find((p) => roleOf(p.key) === "fan")?.key;
    if (fan) expect(saved.history).toContain(`prep:${fan}:airflow:${/rear|top/.test(firstAttachment(built, fan)!.target.mountPointId) ? "exhaust" : "intake"}`);
    expect(saved.groups?.length).toBe(simplePartOrder(createSimpleBuild()).length);
  });
});

describe("a refusal changes nothing and says why", () => {
  it("mandatory prerequisites: the cooler needs the CPU, the card the board in the case; the practice build's board its parts", () => {
    activateSimpleModel(planModel(gaming()));
    const start = createSimpleBuild();
    const before = json(start);
    expect(planInstall(start, "cooler")).toEqual({ ok: false, reason: "required", block: "cpuFirst" });
    expect(planInstall(start, "gpu")).toEqual({ ok: false, reason: "required", block: "boardFirst" });
    expect(json(start)).toBe(before);
    activateSimpleModel(LEGACY_MODEL);
    expect(planInstall(createSimpleBuild(), "motherboard")).toEqual({ ok: false, reason: "required", block: "prepareBoard" });
  });

  it("an installed part, a running PC", () => {
    activateSimpleModel(planModel(gaming()));
    const saved = click(emptySimpleSnapshot(), "psu");
    expect(planInstall(simpleBuildFromSnapshot(saved), "psu")).toEqual({ ok: false, reason: "alreadyIn" });
    const running = { ...createSimpleBuild(), power: { ...createSimpleBuild().power, pressed: true } };
    expect(planInstall(running, "psu")).toEqual({ ok: false, reason: "turnOff" });
  });

  it("a liquid cooler before the board is in the case: refused whole, nothing fitted or saved (no pump-only action)", () => {
    activateSimpleModel(planModel(gaming({ cooler: "arctic-liquid-freezer-iii-280" })));
    let saved = click(emptySimpleSnapshot(), "cpu");
    const state = simpleBuildFromSnapshot(saved);
    const before = json(state);
    expect(planInstall(state, "aio", undefined, saved.history)).toEqual({ ok: false, reason: "required", block: "boardFirst" });
    expect(json(state)).toBe(before);
    // With the board in the case, the case's own front fan is still in the radiator's place: named, nothing changes.
    for (const key of ["ram", "ram2", "motherboard"]) saved = click(saved, key);
    const fanned = simpleBuildFromSnapshot(saved);
    expect(planInstall(fanned, "aio", undefined, saved.history)).toEqual({ ok: false, reason: "fanInTheWay", fan: "sfan1" });
    expect(json(simpleBuildFromSnapshot(saved))).toBe(json(fanned));
    // Once the learner takes it out: the whole cooler (block, VRM module, radiator, every screw) is one action, and one Undo.
    saved = fanOut(saved, "sfan1");
    const boarded = simpleBuildFromSnapshot(saved);
    const plan = ok(planInstall(boarded, "aio", undefined, saved.history));
    expect(plan.steps).toContain("place:aio");
    expect(plan.steps).toContain("rad:aio");
    expect(plan.steps).toContain("hw:aio:vrm_fan:attached");
    expect(simplePartInstalled(plan.state, "aio")).toBe(true);
    const done = withSimpleSteps(saved, plan.steps);
    expect(lastSimpleAction(done)).toEqual(plan.steps);
    const undone = undoSimpleStep(done)!;
    expect(undone.history).toEqual(saved.history);
    expect(json(simpleBuildFromSnapshot(undone))).toBe(json(boarded));
  });

  it("the practice build's liquid cooler: its own front fan is in the radiator's place, so it is named and nothing moves", () => {
    let s = createSimpleBuild();
    for (const key of ["cpu2", "ram", "ram2", "storage", "motherboard"]) { const r = installSimplePart(s, key); if (!r.ok) throw new Error(key); s = r.state; }
    const before = json(s);
    expect(planInstall(s, "aio")).toEqual({ ok: false, reason: "fanInTheWay", fan: "sfan1" });
    expect(json(s)).toBe(before);
    // The learner takes that fan out by its own steps; then one click fits the whole cooler, and one Undo takes it all back.
    for (let i = 0; i < 4; i += 1) { const r = unscrewSimplePart(s, "sfan1"); if (!r.ok) throw new Error("unscrew"); s = r.state; }
    const lifted = liftSimplePart(s, "sfan1");
    if (!lifted.ok) throw new Error("lift");
    const plan = ok(planInstall(lifted.state, "aio"));
    expect(plan.steps).toContain("place:aio");
    expect(plan.steps).toContain("rad:aio");
    expect(simplePartInstalled(plan.state, "aio")).toBe(true);
    expect(simplePartInstalled(plan.state, "sfan1")).toBe(false); // the fan the learner took out stays out
  });

  it("a radiator for a pump block the learner fitted on the bench by hand: the one click finishes it", () => {
    activateSimpleModel(planModel(gaming({ cooler: "arctic-liquid-freezer-iii-280" })));
    let saved = click(emptySimpleSnapshot(), "cpu");
    // The step-by-step controls fit the block on the bench (owner decision 15): its documented steps, up to the board.
    let s = simpleBuildFromSnapshot(saved);
    for (let step = nextCoolerStep(s, "aio"); step && step.kind !== "boardFirst"; step = nextCoolerStep(s, "aio")) {
      const history = coolerStepHistory(s, "aio", step);
      const r = applyCoolerStep(s, "aio", step);
      if (!r.ok) throw new Error(JSON.stringify(step));
      saved = withSimpleStep(saved, history);
      s = r.state;
    }
    for (const key of ["ram", "ram2", "motherboard"]) saved = click(saved, key);
    saved = fanOut(saved, "sfan1");
    const plan = ok(planInstall(simpleBuildFromSnapshot(saved), "aio", undefined, saved.history));
    expect(plan.steps[0]).toBe("rad:aio");
    expect(plan.steps.some((st) => st.startsWith("place:aio"))).toBe(false);
    expect(simplePartInstalled(plan.state, "aio")).toBe(true);
  });
});

describe("grouped actions in the saved progress", () => {
  it("a single step after a group is undone alone; then the whole group", () => {
    activateSimpleModel(planModel(gaming()));
    const grouped = click(emptySimpleSnapshot(), "psu");
    const after = withSimpleStep(grouped, "sys:panel:open");
    expect(lastSimpleAction(after)).toEqual(["sys:panel:open"]);
    const one = undoSimpleStep(after)!;
    expect(one.history).toEqual(grouped.history);
    expect(one.groups).toEqual(grouped.groups);
    expect(undoSimpleStep(one)!.history).toEqual([]);
  });

  it("is kept through a reload, and an older save without groups still undoes one step at a time", () => {
    activateSimpleModel(planModel(gaming()));
    const grouped = click(emptySimpleSnapshot(), "psu");
    const reloaded = parseSimpleSnapshot(JSON.parse(JSON.stringify(grouped)))!;
    expect(reloaded.groups).toEqual(grouped.groups);
    expect(undoSimpleStep(reloaded)!.history).toEqual([]);
    const { groups: _g, ...older } = grouped;
    const old = parseSimpleSnapshot(JSON.parse(JSON.stringify(older)))!;
    expect(old.groups).toBeUndefined();
    expect(undoSimpleStep(old)!.history).toEqual(grouped.history.slice(0, -1));
  });

  it("drops malformed groups but keeps the save", () => {
    activateSimpleModel(planModel(gaming()));
    const grouped = click(emptySimpleSnapshot(), "psu");
    for (const groups of [[[0, 99]], [[3, 2]], [[0, 1]], "x", [[0, 2], [1, 3]]]) {
      const parsed = parseSimpleSnapshot({ ...grouped, groups });
      expect(parsed?.history).toEqual(grouped.history);
      expect(parsed?.groups).toBeUndefined();
    }
  });

  it("follows the history when an older whole-part step leaves it", () => {
    // The practice build's air cooler is removable as one `part:` step (older saves).
    const cpu = withPart(emptySimpleSnapshot(), "cpu");
    const cooled = withPart(cpu, "cooler");
    const grouped = click(cooled, "psu");
    const [a, b] = grouped.groups!.at(-1)!;
    const removed = withoutPart(grouped, "cooler");
    expect(removed.groups).toEqual([[a - 1, b - 1]]);
    expect(undoSimpleStep(removed)!.history).toEqual(["part:cpu"]);
  });

  it("editing the plan keeps each installation whose steps all stay as one action; a changed part's leaves whole", () => {
    activateSimpleModel(planModel(gaming()));
    const saved = click(click(emptySimpleSnapshot(), "cpu"), "psu");
    const [cpuGroup, psuGroup] = saved.groups!;
    // No case fan any more: neither the CPU nor the power supply changes, so both stay single actions.
    const noFan = planModel(gaming({ fans: [] }));
    const kept = rebaseProgress(saved, planModel(gaming()), noFan);
    activateSimpleModel(noFan);
    const same = snapshotFromHistory(kept.history, kept.groups);
    expect(same.history).toEqual(saved.history);
    expect(same.groups).toEqual([cpuGroup, psuGroup]);
    expect(undoSimpleStep(same)!.history).toEqual(saved.history.slice(0, psuGroup![0]));
    // Another power supply: its installation leaves the progress; the CPU's is still one action.
    activateSimpleModel(planModel(gaming()));
    const otherPsu = planModel(gaming({ psu: "corsair-rm650e-2025" }));
    const rebased = rebaseProgress(saved, planModel(gaming()), otherPsu);
    activateSimpleModel(otherPsu);
    const snap = snapshotFromHistory(rebased.history, rebased.groups);
    expect(snap.history).toEqual(saved.history.slice(0, cpuGroup![1]));
    expect(snap.groups).toEqual([cpuGroup]);
    expect(undoSimpleStep(snap)!.history).toEqual([]);
  });

  it("malformed group metadata from storage never stops the plan from being rebased; the history stays, valid groups stay", () => {
    activateSimpleModel(planModel(gaming()));
    const saved = click(click(emptySimpleSnapshot(), "cpu"), "psu");
    const noFan = planModel(gaming({ fans: [] }));
    for (const groups of ["invalid", [null], [{}], [[0, 99]], [[3, 2]], [[0, 1]], { 0: [0, 2] }, [[0, 2], "x"]]) {
      activateSimpleModel(planModel(gaming()));
      const r = rebaseProgress({ ...saved, groups }, planModel(gaming()), noFan);
      activateSimpleModel(noFan);
      const snap = snapshotFromHistory(r.history, groups);
      expect(snap.history, JSON.stringify(groups)).toEqual(saved.history);
      expect(snap.groups, JSON.stringify(groups)).toBeUndefined();
      expect(snapshotFromHistory(r.history, r.groups).groups, JSON.stringify(groups)).toBeUndefined();
    }
    activateSimpleModel(planModel(gaming()));
    const valid = rebaseProgress(saved, planModel(gaming()), noFan);
    activateSimpleModel(noFan);
    expect(snapshotFromHistory(valid.history, valid.groups).groups).toEqual(saved.groups);
  });

  it("a running PC is not undone", () => {
    activateSimpleModel(planModel(gaming()));
    const grouped = click(emptySimpleSnapshot(), "psu");
    expect(startSimplePC(simpleBuildFromSnapshot(grouped)).ok).toBe(false);
    expect(lastSimpleAction({ ...grouped, powered: true })).toEqual([]);
  });
});

describe("every installable part of each valid offered build goes in with one click each, in the guide's order", () => {
  // Strict: every part the guide offers next installs at once (no refusal accepted), and the build ends complete.
  const builds: [string, () => void, string[]][] = [
    ["practice build (air cooler)", () => activateSimpleModel(LEGACY_MODEL), []],
    ["practice build with the Core i9 and liquid cooler, once its front fan is out", () => activateSimpleModel(LEGACY_MODEL), ["cpu2"]],
    ["gaming Z790", () => activateSimpleModel(planModel(gaming())), []],
    ["gaming Z790 with the 280 mm liquid cooler", () => activateSimpleModel(planModel(gaming({ cooler: "arctic-liquid-freezer-iii-280" }))), []],
    ["study H81", () => activateSimpleModel(planModel(study)), []],
  ];
  for (const [name, activate, first] of builds) {
    it(name, () => {
      activate();
      let saved = emptySimpleSnapshot();
      for (const key of first) saved = click(saved, key);
      for (let i = 0; i < 30; i += 1) {
        let state = simpleBuildFromSnapshot(saved);
        const key = simplePartOrder(state).find((k) => !simpleSlotFilled(state, slotOf(k)));
        if (!key) break;
        // A liquid cooler in the 4000D: the case's own front fan sits in the radiator's place. That exact prerequisite is
        // the only refusal allowed; the learner takes the fan out by its own steps (it is never moved for them).
        if (key === "aio" && simplePartInstalled(state, "sfan1")) {
          expect(planInstall(state, key, undefined, saved.history)).toEqual({ ok: false, reason: "fanInTheWay", fan: "sfan1" });
          saved = fanOut(saved, "sfan1");
          state = simpleBuildFromSnapshot(saved);
        }
        const plan = planInstall(state, key, undefined, saved.history);
        expect(plan.ok, `${key}: ${JSON.stringify(plan)}`).toBe(true);
        if (plan.ok) saved = withSimpleSteps(saved, plan.steps);
      }
      const built = simpleBuildFromSnapshot(saved);
      expect(simpleAllPartsIn(built)).toBe(true);
      expect(SIMPLE_PARTS.every((p) => simpleSlotFilled(built, slotOf(p.key)))).toBe(true);
      expect(parseSimpleSnapshot(JSON.parse(JSON.stringify(saved)))?.history).toEqual(saved.history);
      expect(saved.history.every((s: SimpleStep) => !s.startsWith("cable:") && !s.startsWith("plug:"))).toBe(true);
      expect(built.cables.every((c) => Object.values(c.ends).every((end) => end?.kind !== "part"))).toBe(true);
    });
  }
});

describe("Connect selected cable: every missing end of one lead in one action", () => {
  // Two SATA drives: their power leads share one modular PSU cable (one physical end at the power supply).
  const twoSata = () => gaming({ storage: ["samsung-990-pro-1tb", "seagate-barracuda-2tb-st2000dm008", "samsung-870-evo-1tb"] });
  /** Every part in by one click each, as the page does; no lead connected. */
  function allParts(): SimpleSnapshot {
    let saved = emptySimpleSnapshot();
    for (let i = 0; i < 30; i += 1) {
      const state = simpleBuildFromSnapshot(saved);
      const key = simplePartOrder(state).find((k) => !simpleSlotFilled(state, slotOf(k)));
      if (!key) break;
      saved = click(saved, key);
    }
    return saved;
  }
  const connect = (saved: SimpleSnapshot, key: string, chosen: Record<number, string> = {}) => {
    const plan = planConnect(simpleBuildFromSnapshot(saved), key, chosen);
    if (!plan.ok) throw new Error(JSON.stringify(plan));
    return { plan, saved: withSimpleSteps(saved, plan.steps) };
  };
  const otherLeads = (s: PCBuildState, key: string) => {
    const own = new Set(simpleCableEnds(key).map((e) => e.cableId));
    return JSON.stringify([s.parts, s.cables.filter((c) => !own.has(c.id))]);
  };

  it("a fully loose lead: both ends in their sockets, the right way round, one action; one Undo takes back exactly that", () => {
    activateSimpleModel(planModel(twoSata()));
    const base = allParts();
    const before = simpleBuildFromSnapshot(base);
    const { plan, saved } = connect(base, "atx");
    expect(plan.steps).toEqual(simpleCableEnds("atx").map((e, i) => endStep("plug", "atx", i, e.portId)));
    expect(simpleCableConnected(plan.state, "atx")).toBe(true);
    expect(otherLeads(plan.state, "atx")).toBe(otherLeads(before, "atx"));
    expect(json(simpleBuildFromSnapshot(saved))).toBe(json(plan.state));
    expect(saved.groups?.at(-1)).toEqual([base.history.length, base.history.length + 2]);
    const undone = undoSimpleStep(saved)!;
    expect(undone.history).toEqual(base.history);
    expect(json(simpleBuildFromSnapshot(undone))).toBe(json(before));
    expect(parseSimpleSnapshot(JSON.parse(JSON.stringify(saved)))?.groups).toEqual(saved.groups);
  });

  it("one end already in stays; only the missing end is plugged (a single step, undone alone)", () => {
    activateSimpleModel(planModel(twoSata()));
    const end0 = simpleCableEnds("cpuPower")[0]!;
    const base = withSimpleStep(allParts(), endStep("plug", "cpuPower", 0, end0.portId));
    const { plan, saved } = connect(base, "cpuPower");
    expect(plan.steps).toEqual([endStep("plug", "cpuPower", 1, simpleCableEnds("cpuPower")[1]!.portId)]);
    expect(undoSimpleStep(saved)!.history).toEqual(base.history);
    expect(simpleEndPlugged(simpleBuildFromSnapshot(undoSimpleStep(saved)!), end0)).toBe(true);
  });

  it("a shared physical end another lead put in is kept, never doubled; Undo leaves it in and the other lead connected", () => {
    activateSimpleModel(planModel(twoSata()));
    const first = connect(allParts(), "sataPower1").saved;
    const shared = simpleCableEnds("sataPower2")[0]!;
    expect(simpleEndPlugged(simpleBuildFromSnapshot(first), shared)).toBe(true);
    const { plan, saved } = connect(first, "sataPower2");
    expect(plan.steps).toEqual([endStep("plug", "sataPower2", 1, simpleCableEnds("sataPower2")[1]!.portId)]);
    expect(simpleCableConnected(plan.state, "sataPower1") && simpleCableConnected(plan.state, "sataPower2")).toBe(true);
    const undone = simpleBuildFromSnapshot(undoSimpleStep(saved)!);
    expect(simpleCableConnected(undone, "sataPower1")).toBe(true);
    expect(simpleEndPlugged(undone, shared)).toBe(true);
    expect(simpleCableConnected(undone, "sataPower2")).toBe(false);
  });

  it("refusals change nothing: already connected, parts missing, PC on, and a socket that does not take the plug", () => {
    activateSimpleModel(planModel(twoSata()));
    const base = allParts();
    const connected = connect(base, "atx").saved;
    expect(planConnect(simpleBuildFromSnapshot(connected), "atx")).toEqual({ ok: false, reason: "alreadyIn" });
    expect(planConnect(createSimpleBuild(), "atx")).toEqual({ ok: false, reason: "fitCableParts" });
    const state = simpleBuildFromSnapshot(base);
    expect(planConnect({ ...state, power: { ...state.power, pressed: true } }, "atx")).toEqual({ ok: false, reason: "turnOff" });
    const end = simpleCableEnds("cpuPower")[1]!;
    const lookAlike = simplePortChoices(state, end).find((c) => !c.fits)!;
    const before = json(state);
    const wrong = planConnect(state, "cpuPower", { 1: lookAlike.portId });
    expect(wrong).toMatchObject({ ok: false, reason: "refused" });
    expect(wrong.ok === false && wrong.reason === "refused" && wrong.message?.en).toBeTruthy();
    expect(json(state)).toBe(before);
  });

  it("an occupied socket is refused in the engine's words, nothing is unplugged; with none chosen the controls' free socket is used", () => {
    activateSimpleModel(planModel(twoSata()));
    const fans = simpleCablesFor(simpleBuildFromSnapshot(allParts())).filter((c) => c.key.startsWith("caseFan")).map((c) => c.key);
    expect(fans.length).toBeGreaterThan(1);
    const [a, b] = fans as [string, string];
    // Lead a goes into lead b's planned header.
    const bPort = simpleCableEnds(b)[0]!.portId;
    const base = connect(allParts(), a, { 0: bPort }).saved;
    const state = simpleBuildFromSnapshot(base);
    const before = json(state);
    const taken = planConnect(state, b, { 0: bPort });
    expect(taken).toMatchObject({ ok: false, reason: "refused" });
    expect(json(state)).toBe(before);
    // Nothing chosen: the default (a free equivalent header) is taken, and lead a stays where it is.
    const { plan } = connect(base, b);
    expect(plan.steps[0]).not.toContain(`@${bPort}`);
    expect(simpleCableConnected(plan.state, a) && simpleCableConnected(plan.state, b)).toBe(true);
  });

  // Every valid offered build: pump, liquid-cooler and older-board headers, modular and fixed leads.
  const connectBuilds: [string, () => void, string[]][] = [
    ["practice build (air cooler)", () => activateSimpleModel(LEGACY_MODEL), []],
    ["practice build with the Core i9 and liquid cooler", () => activateSimpleModel(LEGACY_MODEL), ["cpu2"]],
    ["gaming Z790", () => activateSimpleModel(planModel(gaming())), []],
    ["gaming Z790 with the 280 mm liquid cooler", () => activateSimpleModel(planModel(gaming({ cooler: "arctic-liquid-freezer-iii-280" }))), []],
    ["study H81", () => activateSimpleModel(planModel(study)), []],
  ];
  for (const [name, activate, first] of connectBuilds) {
    it(`${name}: every lead connects with one press each; parts stay as they were`, () => {
      activate();
      let saved = emptySimpleSnapshot();
      for (const key of first) saved = click(saved, key);
      for (let i = 0; i < 30; i += 1) {
        const state = simpleBuildFromSnapshot(saved);
        const key = simplePartOrder(state).find((k) => !simpleSlotFilled(state, slotOf(k)));
        if (!key) break;
        // The case's own front fan comes out (by its own steps) where a liquid cooler's radiator goes.
        if (key === "aio" && simplePartInstalled(state, "sfan1")) saved = fanOut(saved, "sfan1");
        saved = click(saved, key);
      }
      const parts = JSON.stringify(simpleBuildFromSnapshot(saved).parts);
      const leads = simpleCablesFor(simpleBuildFromSnapshot(saved));
      expect(leads.length).toBeGreaterThan(3);
      // The lead of the case fan taken out for the radiator has no fan to go to: refused, nothing changed.
      const fanless = (key: string) => simpleCableMissingParts(simpleBuildFromSnapshot(saved), key).join() === "sfan1";
      for (const { key } of leads) {
        const plan = planConnect(simpleBuildFromSnapshot(saved), key);
        if (plan.ok) saved = withSimpleSteps(saved, plan.steps);
        else expect(plan.reason, key).toBe(fanless(key) ? "fitCableParts" : "alreadyIn");
      }
      const built = simpleBuildFromSnapshot(saved);
      expect(leads.every((c) => simpleCableConnected(built, c.key) || fanless(c.key))).toBe(true);
      expect(JSON.stringify(built.parts)).toBe(parts);
      expect(parseSimpleSnapshot(JSON.parse(JSON.stringify(saved)))?.history).toEqual(saved.history);
    });
  }

  it("every lead of the build connects with one press each; parts stay as they were", () => {
    activateSimpleModel(planModel(twoSata()));
    let saved = allParts();
    const parts = JSON.stringify(simpleBuildFromSnapshot(saved).parts);
    for (const { key } of simpleCablesFor(simpleBuildFromSnapshot(saved))) {
      const plan = planConnect(simpleBuildFromSnapshot(saved), key);
      if (plan.ok) saved = withSimpleSteps(saved, plan.steps);
      else expect(plan.reason, key).toBe("alreadyIn");
    }
    const built = simpleBuildFromSnapshot(saved);
    expect(simpleCablesFor(built).every((c) => simpleCableConnected(built, c.key))).toBe(true);
    expect(JSON.stringify(built.parts)).toBe(parts);
  });
});
