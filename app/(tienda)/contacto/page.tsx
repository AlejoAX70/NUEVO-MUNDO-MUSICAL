import type { Metadata } from "next";
import { ContactoView } from "@/components/views/ContactoView";
import { loadSiteTexts } from "@/lib/cms/load";

export const metadata: Metadata = { title: "Contacto", description: "Escríbenos por WhatsApp, por correo o pasa por la sede." };

export default async function ContactPage() {
  return <ContactoView texts={await loadSiteTexts()} />;
}
