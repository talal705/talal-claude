import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProgrammingPage } from "@/components/learning/ProgrammingPage";
import { getExecutionService } from "@/lib/server/execution/service";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: `${t("nav.programming")} | ${t("site.name")}`, description: t("learning.codeIntro") };
}

export default function Programming() {
  // A server setting: without an execution service the page never calls the routes that would only answer 500.
  return <ProgrammingPage runnerConfigured={getExecutionService() !== null} />;
}
