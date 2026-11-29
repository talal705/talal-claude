"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { TargetLink } from "../TargetLink";
import { PLAN_KEY, PLAN_PROGRESS_KEY, SIMPLE_SAVE_KEY } from "../pc/storage-keys";
import styles from "./learning.module.css";

/**
 * Saved assembly progress to come back to, matching what /pc opens: the practice build when it was the screen last
 * used (no link if it has no steps), else the planned build's, else the practice build's.
 * Read from storage directly so Home loads no planner or catalog; /pc checks the build fully when it opens.
 */
function resumeTarget(): "plan" | "practice" | null {
  try {
    const saved = (key: string) => JSON.parse(localStorage.getItem(key) ?? "null") as { version?: unknown; plan?: unknown; history?: unknown[]; phase?: string } | null;
    const history = (key: string) => saved(key)?.history?.length ?? 0;
    const phase = saved(PLAN_KEY)?.phase;
    const planned = saved(PLAN_PROGRESS_KEY)?.version === 4 && Boolean(saved(PLAN_PROGRESS_KEY)?.plan) && history(PLAN_PROGRESS_KEY) > 0;
    const practice = history(SIMPLE_SAVE_KEY) > 0;
    if (phase === "legacy") return practice ? "practice" : null;
    if (planned) return "plan";
    return practice ? "practice" : null;
  } catch { return null; }
}

/** Home: what VTE is, its two learning paths, and where to go next. Programming and PC assembly have their own pages. */
export function LearningHome() {
  const t = useTranslations("learning");
  const router = useRouter();
  const [resume, setResume] = useState<"plan" | "practice" | null>(null);
  useEffect(() => {
    // Links from before the four pages (the programming section of this page) open its page now.
    if (window.location.hash === "#programming") { router.replace("/programming"); return; }
    setResume(resumeTarget());
  }, [router]);

  return <div className={styles.home}>
    <section className={styles.hero} id="welcome" aria-labelledby="welcome-title">
      <span className={styles.eyebrow}>{t("eyebrow")}</span>
      <h1 id="welcome-title">{t("name")}</h1>
      <p className={styles.tagline}>{t("tagline")}</p>
      <p className={styles.intro}>{t("home.intro")}</p>
      <div className={styles.links}>
        <TargetLink href="/parts" targetId="home:ui:lab-pc" className={styles.primary}>{t("home.choose")}</TargetLink>
        <TargetLink href="/programming" targetId="home:ui:lab-code" className={styles.secondary}>{t("home.code")}</TargetLink>
        {resume && <Link href={resume === "plan" ? "/pc" : "/pc?practice=1"} className={styles.secondary}>{t(resume === "plan" ? "home.resume" : "home.resumePractice")}</Link>}
      </div>
    </section>

    <section className={styles.paths} id="pc-builder" aria-label={t("home.pathsTitle")}>
      <article className={styles.pathCard}>
        <h2>{t("home.pcTitle")}</h2>
        <p>{t("home.pcText")}</p>
        <ol className={styles.journey} aria-label={t("home.journeyLabel")}>
          {[1, 2, 3].map((n) => <li key={n}><span aria-hidden="true">{n}</span>{t(`home.journey${n}` as "home.journey1")}</li>)}
        </ol>
        <Link href="/parts" className={styles.primary}>{t("home.choose")}</Link>
      </article>
      <article className={styles.pathCard}>
        <h2>{t("home.codeTitle")}</h2>
        <p>{t("home.codeText")}</p>
        <ul className={styles.facts}>
          <li>{t("home.codeFact1")}</li>
          <li>{t("home.codeFact2")}</li>
        </ul>
        <Link href="/programming" className={styles.secondary}>{t("home.code")}</Link>
      </article>
    </section>

    <section className={styles.tools} aria-labelledby="tools-title">
      <h2 id="tools-title">{t("home.toolsTitle")}</h2>
      <ul>
        <li><Link href="/pc?practice=1">{t("home.toolPractice")}</Link><span>{t("home.toolPracticeText")}</span></li>
        <li><Link href="/network">{t("home.toolNetwork")}</Link><span>{t("home.toolNetworkText")}</span></li>
        <li><Link href="/projects">{t("home.toolProjects")}</Link><span>{t("home.toolProjectsText")}</span></li>
      </ul>
      <p className={styles.helperNote}>{t("helperNote")}</p>
    </section>
    <footer className={styles.footer}>{t("footer")}</footer>
  </div>;
}
