import { site } from "@/lib/site";

/** Datos de contacto y de la sede ya listos para pintar. Vienen de «Datos de contacto» del sitio en el panel. */
export interface SiteContact {
  /** Solo dígitos con indicativo (573001234567): así lo guarda el panel y así lo pide wa.me */
  whatsapp: string;
  phoneDisplay: string;
  email: string;
  /** Primer renglón de la dirección */
  address: string;
  /** Segundo renglón (ciudad); vacío si la dirección se escribió en uno solo */
  city: string;
  mapsUrl: string;
  social: { instagram: string; facebook: string; youtube: string };
}

/** Respaldo: los datos de ejemplo de lib/site.ts */
export const DEFAULT_SITE_CONTACT: SiteContact = {
  whatsapp: site.whatsapp,
  phoneDisplay: site.phoneDisplay,
  email: site.email,
  address: site.store.address,
  city: site.store.city,
  mapsUrl: site.store.mapsUrl,
  social: { instagram: site.social.instagram, facebook: site.social.facebook, youtube: site.social.youtube },
};

/** GET /storefront/cms/config (solo lo que la tienda usa) */
export interface CmsSiteConfig {
  contact_email: string | null;
  contact_phone: string | null;
  contact_address: string | null;
  social_links: { platform: string; url: string }[] | null;
}

/** 573001234567 → +57 300 123 4567 (otros países: solo el «+» adelante) */
export function formatPhone(digits: string): string {
  const co = /^57(\d{3})(\d{3})(\d{4})$/.exec(digits);
  return co ? `+57 ${co[1]} ${co[2]} ${co[3]}` : `+${digits}`;
}

/** Lo que el panel tenga lleno reemplaza al respaldo, dato por dato. */
export function buildContact(config: CmsSiteConfig | null): SiteContact {
  if (!config) return DEFAULT_SITE_CONTACT;
  const link = (platform: string) => (config.social_links ?? []).find((s) => s.platform?.trim().toLowerCase() === platform && /^https?:\/\//i.test(s.url?.trim() ?? ""))?.url.trim();
  // WhatsApp: el enlace wa.me de las redes del sitio si existe; si no, el teléfono de contacto
  const fromLink = /wa\.me\/(\d{8,15})/.exec(link("whatsapp") ?? "")?.[1];
  const phone = (config.contact_phone ?? "").replace(/\D/g, "");
  const whatsapp = fromLink ?? (phone.length >= 8 ? phone : "");
  const [address, ...rest] = (config.contact_address ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return {
    whatsapp: whatsapp || DEFAULT_SITE_CONTACT.whatsapp,
    phoneDisplay: phone.length >= 8 ? formatPhone(phone) : whatsapp ? formatPhone(whatsapp) : DEFAULT_SITE_CONTACT.phoneDisplay,
    email: config.contact_email?.trim() || DEFAULT_SITE_CONTACT.email,
    address: address ?? DEFAULT_SITE_CONTACT.address,
    city: address ? rest.join(", ") : DEFAULT_SITE_CONTACT.city,
    mapsUrl: link("maps") ?? DEFAULT_SITE_CONTACT.mapsUrl,
    social: {
      instagram: link("instagram") ?? DEFAULT_SITE_CONTACT.social.instagram,
      facebook: link("facebook") ?? DEFAULT_SITE_CONTACT.social.facebook,
      youtube: link("youtube") ?? DEFAULT_SITE_CONTACT.social.youtube,
    },
  };
}

export function waLink(whatsapp: string, message: string) {
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
}
