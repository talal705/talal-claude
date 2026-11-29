import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PcAssembly } from "@/components/pc/PcBuilder";
import { LabPage, labMetadata, type LabSearchParams } from "@/components/LabPage";
import { isTutorAiConfigured } from "@/lib/server/tutor/providers";

/** The detailed workspace keeps its own title; the assembly is named as in the header. */
export async function generateMetadata({ searchParams }: { searchParams: LabSearchParams }): Promise<Metadata> {
  if ((await searchParams).advanced === "1") return labMetadata("pc");
  const t = await getTranslations();
  return { title: `${t("nav.assembly")} | ${t("site.name")}`, description: t("labs.pc.description") };
}

/** PC Assembly. `?advanced=1` keeps the detailed workspace for old saved builds; `?practice=1` opens the practice build. */
export default async function Page({ searchParams }: { searchParams: LabSearchParams }) {
  const query = await searchParams;
  if (query.advanced === "1") return <LabPage lab="pc" searchParams={Promise.resolve(query)} />;
  return <PcAssembly aiConfigured={isTutorAiConfigured()} practice={query.practice === "1"} />;
}
