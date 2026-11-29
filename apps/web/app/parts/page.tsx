import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PartsPlanner } from "@/components/pc/PcBuilder";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: `${t("nav.parts")} | ${t("site.name")}`, description: t("simplePc.planner.intro") };
}

/** Choose Parts: the build planner on its own page (no assembly workspace or 3D scene is loaded here). */
export default function PartsPage() {
  return <PartsPlanner />;
}
