"use client";

import { MessageCircle } from "lucide-react";
import { useSiteContent } from "@/components/SiteContentProvider";

export function WhatsAppFab() {
  const { whatsappLink } = useSiteContent();
  return (
    <a
      href={whatsappLink("Hola, quiero asesoría para elegir un instrumento.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="fixed bottom-24 right-4 z-30 flex size-13 items-center justify-center rounded-full bg-ok text-bone shadow-lift transition-transform duration-300 hover:scale-105 sm:right-6"
    >
      <MessageCircle className="size-6" />
    </a>
  );
}
