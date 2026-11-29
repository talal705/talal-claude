"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { BuildPlanner } from "./BuildPlanner";
import { parsePlannedBuild, planModel, rebaseProgress, snapshotFromHistory, type PlannedBuild } from "./plan-model";
import { checkBuildPlan } from "./planner-data";
import dynamic from "next/dynamic";
import { activateSimpleModel, LEGACY_MODEL } from "./simple-model";
import { PLAN_KEY, PLAN_PROGRESS_KEY, SIMPLE_SAVE_KEY } from "./storage-keys";
import styles from "./planner.module.css";
/** One-shot message from Start assembly on /parts to /pc ("steps kept / undone"); this tab only, not saved progress. */
const NOTICE_KEY = "ytl_pc_start_notice";

// The assembly workspace (and, behind it, the 3D scene) is fetched only on the assembly page, never with the planner.
const SimplePcLab = dynamic(() => import("./SimplePcLab").then((m) => m.SimplePcLab), {
  ssr: false,
  loading: () => <div style={{ minHeight: "60vh" }} role="status" aria-busy="true" />,
});
const EMPTY: PlannedBuild = { version: 1, purpose: null, workload: "", parts: { storage: [], fans: [] } };

const read = (key: string): unknown => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; } };
const write = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage is optional. */ } };

type Phase = "plan" | "assemble" | "legacy";
/** The saved plan and the screen last used (`phase` is still written in the same format). */
const readPlan = () => {
  const stored = read(PLAN_KEY) as { build?: unknown; phase?: unknown } | null;
  return { build: parsePlannedBuild(stored?.build) ?? EMPTY, phase: stored?.phase as Phase | undefined };
};
const writePhase = (build: PlannedBuild, phase: Phase) => write(PLAN_KEY, { build, phase });
/** The plan the saved assembly progress belongs to, when the catalog can still assemble it; else null. */
function assembledPlan(): PlannedBuild | null {
  const progress = read(PLAN_PROGRESS_KEY) as { version?: unknown; plan?: unknown } | null;
  const plan = progress?.version === 4 ? parsePlannedBuild(progress.plan) : null;
  if (!plan || !checkBuildPlan(plan.parts).ready) return null;
  try { planModel(plan); return plan; } catch { return null; /* A plan the catalog no longer assembles: planner only. */ }
}

/** /parts: purpose → parts → My Build. Start assembly keeps every step the change does not affect, then opens /pc. */
export function PartsPlanner() {
  const t = useTranslations("simplePc.planner");
  const router = useRouter();
  const [build, setBuild] = useState<PlannedBuild | null>(null);
  const [assembled, setAssembled] = useState<PlannedBuild | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setBuild(readPlan().build);
    setAssembled(assembledPlan());
  }, []);
  useEffect(() => { if (build) writePhase(build, "plan"); }, [build]);

  function start() {
    if (!build || !checkBuildPlan(build.parts).ready) return;
    let next: ReturnType<typeof planModel>;
    try { next = planModel(build); } catch { setNotice(t("cannotAssemble")); return; }
    const progress = read(PLAN_PROGRESS_KEY) as { version?: number; placed: string[]; connected: string[]; history: string[]; powered: boolean; groups?: unknown } | null;
    let message: string | null = null;
    if (assembled && progress?.version === 4 && Array.isArray(progress.history) && progress.history.length > 0) {
      // Same page, other parts: keep every step the change does not affect.
      const r = rebaseProgress({ ...progress, powered: false }, planModel(assembled), next);
      activateSimpleModel(next);
      const kept = snapshotFromHistory(r.history, r.groups);
      write(PLAN_PROGRESS_KEY, kept);
      const undone = progress.history.length - kept.history.length;
      message = undone > 0 ? t("progressKept", { kept: kept.history.length, undone }) : null;
    } else {
      activateSimpleModel(next);
      write(PLAN_PROGRESS_KEY, snapshotFromHistory([]));
    }
    try { if (message) sessionStorage.setItem(NOTICE_KEY, message); else sessionStorage.removeItem(NOTICE_KEY); } catch { /* The notice is optional. */ }
    writePhase(build, "assemble");
    router.push("/pc");
  }

  if (!build) return <div style={{ minHeight: "60vh" }} aria-busy="true" />;
  return <BuildPlanner build={build} onChange={setBuild} onStart={start} hasProgress={assembled !== null} onContinue={() => router.push("/pc")} legacyAvailable onLegacy={() => router.push("/pc?practice=1")} notice={notice} />;
}

/**
 * /pc: the assembly of the saved build. `?practice=1`, or a learner last in the practice build, opens the fixed
 * practice build. With no build to assemble it says so and points to the planner and the practice
 * build; it never replaces saved work.
 */
export function PcAssembly({ aiConfigured = false, practice = false }: { aiConfigured?: boolean; practice?: boolean }) {
  const t = useTranslations("simplePc.planner");
  const router = useRouter();
  const [view, setView] = useState<{ phase: "loading" | "none" | "assemble" | "legacy"; plan: PlannedBuild | null; notice: string | null }>({ phase: "loading", plan: null, notice: null });

  useEffect(() => {
    const { build, phase } = readPlan();
    const plan = assembledPlan();
    let notice: string | null = null;
    try { notice = sessionStorage.getItem(NOTICE_KEY); sessionStorage.removeItem(NOTICE_KEY); } catch { /* None. */ }
    // As before: a learner last in the practice build comes back to it (the planner's Continue assembly leads to the plan).
    if (practice || phase === "legacy") {
      activateSimpleModel(LEGACY_MODEL);
      writePhase(build, "legacy");
      setView({ phase: "legacy", plan: null, notice: null });
    } else if (plan) {
      activateSimpleModel(planModel(plan));
      writePhase(build, "assemble");
      setView({ phase: "assemble", plan, notice });
    } else setView({ phase: "none", plan: null, notice: null });
  }, [practice]);
  const model = useMemo(() => (view.phase === "assemble" && view.plan ? planModel(view.plan) : LEGACY_MODEL), [view]);

  if (view.phase === "loading") return <div style={{ minHeight: "60vh" }} aria-busy="true" />;
  if (view.phase === "none") {
    return (
      <section className={styles.emptyState} aria-labelledby="assembly-empty-title">
        <h1 id="assembly-empty-title">{t("noBuildTitle")}</h1>
        <p>{t("noBuildText")}</p>
        <div className={styles.headActions}>
          <Link href="/parts" className={styles.primary}>{t("noBuildChoose")}</Link>
          <Link href="/pc?practice=1" className={styles.ghost}>{t("legacyBuild")}</Link>
        </div>
      </section>
    );
  }
  return (
    <>
      {view.notice && <p role="status" style={{ maxWidth: 1480, margin: "16px auto 0", padding: "10px 14px", border: "1px solid #2c5e46", borderRadius: 12, background: "#0d1a14", color: "#cfeedd", fontSize: 13 }}>{view.notice}</p>}
      <SimplePcLab key={view.phase} aiConfigured={aiConfigured} onEditBuild={() => router.push("/parts")} saveKey={view.phase === "legacy" ? SIMPLE_SAVE_KEY : PLAN_PROGRESS_KEY} model={model} />
    </>
  );
}
