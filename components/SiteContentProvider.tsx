"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_SITE_CONTACT, waLink, type SiteContact } from "@/lib/cms/contact";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/cms/sections";

interface SiteContentCtx {
  /** Textos de las páginas, por sección (lib/cms/sections.ts) */
  c: SiteContent;
  contact: SiteContact;
  /** Enlace de WhatsApp del negocio con el mensaje ya escrito */
  whatsappLink: (message: string) => string;
}

const fallback: SiteContentCtx = { c: DEFAULT_CONTENT, contact: DEFAULT_SITE_CONTACT, whatsappLink: (m) => waLink(DEFAULT_SITE_CONTACT.whatsapp, m) };
const Ctx = createContext<SiteContentCtx>(fallback);

/**
 * Textos y datos de contacto para los componentes de cliente. Se leen una vez en el servidor
 * (app/layout.tsx); la vista previa del editor (`/cms-preview`) anida otro con el borrador.
 */
export function SiteContentProvider({ content, contact, children }: { content: SiteContent; contact: SiteContact; children: ReactNode }) {
  const value = useMemo<SiteContentCtx>(() => ({ c: content, contact, whatsappLink: (m) => waLink(contact.whatsapp, m) }), [content, contact]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSiteContent() {
  return useContext(Ctx);
}
