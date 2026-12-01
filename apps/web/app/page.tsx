import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { IntroPage } from "@/components/learning/IntroPage";
import { getExecutionService } from "@/lib/server/execution/service";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return { title: t("site.name"), description: t("learning.welcome.lead") };
}

/** The welcome page, on every visit to "/". The app's Home is at /home. */
export default function WelcomePage() {
  return <IntroPage runnerConfigured={getExecutionService() !== null} />;
}
