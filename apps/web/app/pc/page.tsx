import { PcAssembly } from "@/components/pc/PcBuilder";
import { LabPage, labMetadata, type LabSearchParams } from "@/components/LabPage";
import { isTutorAiConfigured } from "@/lib/server/tutor/providers";

export const generateMetadata = () => labMetadata("pc");

/** PC Assembly. `?advanced=1` keeps the detailed workspace for old saved builds; `?practice=1` opens the practice build. */
export default async function Page({ searchParams }: { searchParams: LabSearchParams }) {
  const query = await searchParams;
  if (query.advanced === "1") return <LabPage lab="pc" searchParams={Promise.resolve(query)} />;
  return <PcAssembly aiConfigured={isTutorAiConfigured()} practice={query.practice === "1"} />;
}
