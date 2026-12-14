import type { Metadata } from "next";
import { GuitarraDelCerroView } from "@/components/views/GuitarraDelCerroView";
import { loadSiteTexts } from "@/lib/cms/load";

export const metadata: Metadata = {
  title: "Guitarra del Cerro",
  description: "Guitarra del Cerro: la línea propia de guitarras de Nuevo Mundo Musical. Muy pronto.",
};

export default async function GuitarraDelCerroPage() {
  return <GuitarraDelCerroView texts={await loadSiteTexts()} />;
}
