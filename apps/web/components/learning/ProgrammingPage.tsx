"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ProgrammingLab } from "./ProgrammingLab";
import styles from "./learning.module.css";

/** Programming on its own page: the same lab (its drafts and language are saved as before), Learn or On my own. */
export function ProgrammingPage({ runnerConfigured = false }: { runnerConfigured?: boolean }) {
  const t = useTranslations();
  const [guided, setGuided] = useState(true);
  return (
    <div className={styles.home}>
      <header className={styles.pageHead}>
        <h1>{t("nav.programming")}</h1>
      </header>
      <ProgrammingLab guided={guided} onGuidedChange={setGuided} runnerConfigured={runnerConfigured} />
    </div>
  );
}
