"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { TargetLink } from "./TargetLink";

/** The four main pages. Network, projects and the practice build stay reachable from Home. */
const links = [
  { href: "/", key: "home", target: "shell:ui:nav-home" },
  { href: "/parts", key: "parts", target: "shell:ui:nav-parts" },
  { href: "/pc", key: "assembly", target: "shell:ui:nav-pc" },
  { href: "/programming", key: "programming", target: "shell:ui:nav-code" },
] as const;

export function NavLinks() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const current = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  return (
    <ul className="nav-list">
      {links.map((link) => (
        <li key={link.href}>
          <TargetLink targetId={link.target} href={link.href} className="nav-link" aria-current={current(link.href) ? "page" : undefined}>
            {t(link.key)}
          </TargetLink>
        </li>
      ))}
    </ul>
  );
}
