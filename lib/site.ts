/**
 * Datos de la tienda. TODO LO MARCADO «EJEMPLO» es contenido de muestra:
 * se reemplaza con los datos reales del cliente (o con lo que entregue el panel).
 */
export const site = {
  name: "Nuevo Mundo Musical",
  tagline: "Instrumentos, taller y oído de músico",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3003",
  description:
    "Tienda de instrumentos musicales con taller propio. Guitarras, teclados, percusión, vientos y accesorios, con asesoría de músicos.",

  // EJEMPLO
  whatsapp: "573000000000",
  phoneDisplay: "+57 300 000 0000",
  email: "hola@nuevomundomusical.co",
  foundedYear: 1998,

  // EJEMPLO: una sola sede por ahora
  store: {
    name: "Sede principal",
    address: "Calle 00 # 00-00",
    city: "Ciudad, Colombia",
    mapsUrl: "https://maps.google.com/?q=Nuevo+Mundo+Musical",
    hours: [
      { days: "Lunes a viernes", time: "9:00 a. m. – 6:30 p. m." },
      { days: "Sábados", time: "9:00 a. m. – 5:00 p. m." },
      { days: "Domingos y festivos", time: "Cerrado" },
    ],
  },

  // EJEMPLO: dirección del taller para cotizar envíos. En Colombia, Envia pide el código DANE
  // de la ciudad (Bogotá = 11001000) tanto en `city` como en `postalCode`.
  workshopOrigin: { city: "11001000", state: "DC", country: "CO", postalCode: "11001000" },

  // EJEMPLO: regla de envío
  shipping: {
    freeFrom: 300_000,
    flat: 18_000,
    days: "2 a 5 días hábiles",
  },

  social: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    youtube: "https://youtube.com/",
    tiktok: "https://tiktok.com/",
  },
} as const;

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const nav = [
  { href: "/catalogo", label: "Instrumentos" },
  { href: "/catalogo?kits=1", label: "Empieza a tocar" },
  { href: "/taller", label: "Taller" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
] as const;
