import type { Metadata } from "next";
import { AyudaView } from "@/components/views/AyudaView";
import { loadSiteTexts } from "@/lib/cms/load";

export const metadata: Metadata = { title: "Envíos, garantía y cambios", description: "Cómo enviamos, qué cubre la garantía y cómo cambiar o devolver un producto." };

export default async function HelpPage() {
  return <AyudaView texts={await loadSiteTexts()} />;
}
