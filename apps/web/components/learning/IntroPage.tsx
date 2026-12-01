import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { OldAnchorForward } from "./OldAnchorForward";
import styles from "./learning.module.css";

/**
 * The welcome page at "/": what VTE is, its two learning paths and how to start. It is shown on every visit (no timer,
 * no skip) and loads no lab: Enter Website opens the app's Home at /home. `runnerConfigured` is the same server
 * setting the Programming page uses, so languages that need a code runner are never described as running here.
 */
export async function IntroPage({ runnerConfigured }: { runnerConfigured: boolean }) {
  const t = await getTranslations("learning.welcome");
  const name = (await getTranslations("site"))("name");
  return <div className={styles.home}>
    <OldAnchorForward />
    <section className={styles.hero} aria-labelledby="intro-title">
      <span className={styles.eyebrow}>{t("eyebrow")}</span>
      <h1 id="intro-title">{name}</h1>
      <p className={styles.tagline}>{t("lead")}</p>
      <p className={styles.intro}>{t("purpose")}</p>
      <div className={styles.links}>
        <Link href="/home" className={`${styles.primary} ${styles.enter}`}>{t("enter")}</Link>
      </div>
      <p className={styles.helperNote}>{t("enterNote")}</p>
    </section>

    <section className={styles.paths} aria-label={t("pathsTitle")}>
      <article className={styles.pathCard}>
        <h2>{t("pcTitle")}</h2>
        <p>{t("pcText")}</p>
        <ol className={`${styles.journey} ${styles.steps}`} aria-label={t("journeyLabel")}>
          {[1, 2, 3].map((n) => <li key={n}><span aria-hidden="true">{n}</span><div><strong>{t(`journey${n}` as "journey1")}</strong><small>{t(`journey${n}Text` as "journey1Text")}</small></div></li>)}
        </ol>
      </article>
      <article className={styles.pathCard}>
        <h2>{t("codeTitle")}</h2>
        <p>{t("codeText")}</p>
        <ul className={styles.facts}>
          <li>{t("codeFact1")}</li>
          <li>{t("codeFact2")}</li>
          <li>{t("codeFact3")}</li>
          {!runnerConfigured && <li>{t("codeServerOff")}</li>}
        </ul>
      </article>
    </section>

    <section className={styles.start} aria-labelledby="intro-start-title">
      <h2 id="intro-start-title">{t("startTitle")}</h2>
      <ol className={styles.journey}>
        {[1, 2, 3].map((n) => <li key={n}><span aria-hidden="true">{n}</span>{t(`start${n}` as "start1")}</li>)}
      </ol>
      <p className={styles.helperNote}>{t("toolsText")}</p>
      <div className={styles.links}>
        <Link href="/home" className={styles.primary}>{t("enter")}</Link>
      </div>
    </section>
    <footer className={styles.footer}>{(await getTranslations("learning"))("footer")}</footer>
  </div>;
}
