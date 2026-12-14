import { cache } from "react";
import { StorefrontError, storefrontConnected, storefrontFetch } from "@/lib/storefront/server";
import { buildContact, DEFAULT_SITE_CONTACT, type CmsSiteConfig, type SiteContact } from "./contact";
import { buildContent, CMS_PAGE_SLUG, DEFAULT_CONTENT, type CmsSectionRow, type PlacedSection, type SiteContent } from "./sections";

export interface SiteTexts {
  /** `true` = textos del panel; `false` = los del código (sin backend o sin sitio en el CMS) */
  fromPanel: boolean;
  content: SiteContent;
  contact: SiteContact;
  /** Secciones del panel ubicadas en la tienda: las usa el editor visual */
  placed: PlacedSection[];
}

const LOCAL: SiteTexts = { fromPanel: false, content: DEFAULT_CONTENT, contact: DEFAULT_SITE_CONTACT, placed: [] };

/** El sitio o la página no existen en el CMS (la llave sin sitio responde 401; la página sin publicar, 404). */
const missing = (e: unknown) => e instanceof StorefrontError && (e.status === 401 || e.status === 404);
const building = process.env.NEXT_PHASE === "phase-production-build";

/**
 * Textos de las páginas (portada, taller, nosotros, ayuda, contacto, pie…) y datos de contacto.
 * Con la tienda conectada salen del CMS del panel, con la misma caché del catálogo (ISR de 60 s y
 * al instante cuando el backend llama a `/api/revalidate`). Cada sección que falte queda con el
 * texto del código (lib/cms/sections.ts).
 *
 * Nunca rompe la tienda: sin backend, sin sitio en el CMS o durante el build con la API caída
 * devuelve los textos del código. Si la API falla en una regeneración, lanza: Next sigue
 * sirviendo la última versión buena en lugar de volver a los textos de ejemplo.
 */
export const loadSiteTexts = cache(async (): Promise<SiteTexts> => {
  if (!storefrontConnected) return LOCAL;
  try {
    const [page, config] = await Promise.all([
      storefrontFetch<{ sections: CmsSectionRow[] }>(`/cms/pages/${CMS_PAGE_SLUG}`),
      // Los datos de contacto son aparte: si esa lectura falla, quedan los del código
      storefrontFetch<CmsSiteConfig>("/cms/config").catch(() => null),
    ]);
    return { fromPanel: true, ...buildContent(page.sections ?? []), contact: buildContact(config) };
  } catch (e) {
    if (missing(e) || building) return LOCAL;
    throw e;
  }
});

/**
 * Borrador para el editor del panel: con la llave temporal (`?token=`) la API devuelve los cambios
 * sin publicar. Nunca se guarda en caché. Lanza si la llave caducó o el sitio no existe.
 */
export async function loadDraftTexts(previewToken: string): Promise<SiteTexts> {
  const [page, config] = await Promise.all([
    storefrontFetch<{ sections: CmsSectionRow[] }>(`/cms/pages/${CMS_PAGE_SLUG}`, { revalidate: false, headers: { "X-Cms-Preview": previewToken } }),
    storefrontFetch<CmsSiteConfig>("/cms/config", { revalidate: false }).catch(() => null),
  ]);
  return { fromPanel: true, ...buildContent(page.sections ?? []), contact: buildContact(config) };
}
