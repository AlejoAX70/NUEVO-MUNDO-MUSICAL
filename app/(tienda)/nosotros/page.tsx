import type { Metadata } from "next";
import { NosotrosView } from "@/components/views/NosotrosView";
import { loadSiteTexts } from "@/lib/cms/load";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Nosotros",
  description: `La historia de ${site.name}: una tienda de instrumentos con taller propio desde ${site.foundedYear}.`,
};

export default async function AboutPage() {
  return <NosotrosView texts={await loadSiteTexts()} />;
}
