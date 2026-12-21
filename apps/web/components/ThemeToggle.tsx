"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { usePreferences } from "@/lib/interaction";
import { MoonIcon, SunIcon } from "./icons";

/** A small, persistent light/dark switch for the site shell. */
export function ThemeToggle() {
  const t = useTranslations("nav");
  const { preferences, update } = usePreferences();
  const light = preferences.theme === "light";

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme;
  }, [preferences.theme]);

  const label = t(light ? "themeDark" : "themeLight");
  return (
    <button type="button" className="theme-toggle" aria-label={label} title={label} onClick={() => void update({ theme: light ? "dark" : "light" })}>
      {light ? <MoonIcon /> : <SunIcon />}
      <span className="visually-hidden">{label}</span>
    </button>
  );
}
