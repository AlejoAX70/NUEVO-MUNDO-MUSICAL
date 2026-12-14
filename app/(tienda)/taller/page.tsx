import type { Metadata } from "next";
import { TallerView } from "@/components/views/TallerView";
import { loadSiteTexts } from "@/lib/cms/load";

export const metadata: Metadata = {
  title: "Taller de instrumentos",
  description: "Calibramos, reparamos y restauramos tu instrumento: diagnóstico, calibración, electrónica, pre-amplificación, apantallado, pintura y restauración.",
};

export default async function WorkshopPage() {
  return <TallerView texts={await loadSiteTexts()} />;
}
