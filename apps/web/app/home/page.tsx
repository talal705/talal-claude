import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LearningHome } from "@/components/learning/LearningHome";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: `${t("nav.home")} | ${t("site.name")}`, description: t("learning.home.intro") };
}

/** Home of the app (it was "/" until the welcome page took that address). */
export default function HomePage() {
  return <LearningHome />;
}
