"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { LocaleSwitch } from "./LocaleSwitch";
import { NavLinks } from "./NavLinks";
import { SettingsDialog } from "./SettingsDialog";
import { ThemeToggle } from "./ThemeToggle";

/** One compact header for every page: the VTE name, the four main pages, settings and the language switch. */
export function SiteHeader() {
  const t = useTranslations();
  return (
    <header className="site-header">
      <Link href="/" className="site-name">
        {t("site.name")}
      </Link>
      <nav aria-label={t("nav.primary")}><NavLinks /></nav>
      <div className="header-actions">
        <ThemeToggle />
        <SettingsDialog />
        <LocaleSwitch />
      </div>
    </header>
  );
}
