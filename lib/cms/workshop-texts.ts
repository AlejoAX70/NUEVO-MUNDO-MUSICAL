import { workshopServices, type WorkshopService } from "@/lib/workshop";
import type { SiteContent } from "./sections";

/**
 * Servicios del taller con el nombre, la descripción y la foto que tenga el panel
 * (sección «Taller · Servicios», unidos por `id`). El precio y las reglas de cada servicio
 * siguen en lib/workshop.ts: de ahí sale lo que se cobra.
 */
export function workshopServicesWithTexts(c: SiteContent): WorkshopService[] {
  const byId = new Map(c.taller_servicios.items.map((i) => [i.id, i]));
  return workshopServices.map((s) => {
    const t = byId.get(s.id);
    if (!t) return s;
    return { ...s, name: t.title.trim() || s.name, text: t.text, photo: t.image_url.trim() || s.photo };
  });
}
