/**
 * Textos de las páginas de la tienda, con la misma forma en que se guardan en el CMS del panel
 * (Contenido web → sitio «Nuevo Mundo Musical» → página `inicio`, una sección por bloque).
 *
 * Este archivo cumple dos papeles:
 *  1. RESPALDO: lo que la tienda muestra sin backend, sin sitio en el CMS o si falta una sección.
 *  2. CARGA INICIAL: `scripts/seed-cms.mts` crea las secciones con estos mismos textos.
 *
 * No importa nada a propósito: el script de carga lo lee directo con Node.
 *
 * Reglas del panel que conviene recordar al cambiar la forma:
 *  - La empresa (modo «solo contenido») cambia textos y fotos, pero no el largo de las listas,
 *    ni los enlaces (`*_url` que no sean de foto), ni las claves `id`, `icon` o `layout`.
 *  - En los títulos, `*texto*` sale resaltado y un salto de línea parte el renglón.
 *  - El formulario del panel rotula cada campo con su clave: por eso las claves propias van en
 *    español («texto_del_sello» se lee «Texto del sello»).
 */

/** Tipos de sección del CMS que usa la tienda (los valida `cms-content-validator.service.ts`). */
export type CmsSectionType = "CUSTOM" | "CARDS" | "CTA" | "TEXT_BLOCK" | "CONTACT";

/** Páginas de la tienda donde aparece una sección (la primera es a la que salta el editor). */
export type StoreView = "inicio" | "taller" | "nosotros" | "ayuda" | "contacto" | "guitarra" | "producto";

export const STORE_VIEWS: { id: StoreView; label: string; path: string }[] = [
  { id: "inicio", label: "Inicio", path: "/" },
  { id: "taller", label: "Taller", path: "/taller" },
  { id: "nosotros", label: "Nosotros", path: "/nosotros" },
  { id: "ayuda", label: "Ayuda", path: "/ayuda" },
  { id: "contacto", label: "Contacto", path: "/contacto" },
  { id: "guitarra", label: "Guitarra del Cerro", path: "/guitarra-del-cerro" },
  // En la vista previa se muestra un producto de muestra del catálogo
  { id: "producto", label: "Ficha de producto", path: "/catalogo" },
];

/** Slug de la página del CMS que guarda todas las secciones (la única que el editor visual muestra). */
export const CMS_PAGE_SLUG = "inicio";

const NBSP = " ";
const noItems: { title: string; text: string }[] = [];

export const DEFAULT_CONTENT = {
  /* ── En todas las páginas ───────────────────────────────────────────── */
  franja: {
    paragraphs: [`Envío gratis desde $${NBSP}300.000`, "Cada instrumento sale revisado de nuestro taller", "Recoge en la sede sin costo"],
  },

  /* ── Ficha de cada producto: recuadro de envío, recogida, factura y crédito ── */
  ficha_producto: {
    // {costo} = lo que cuesta hoy el envío (precio del producto «Envío a domicilio» del panel)
    envio: "Envío por {costo} a todo el país, en 2 a 5 días hábiles.",
    envio_gratis: "Envío gratis a todo el país, en 2 a 5 días hábiles.",
    recogida: "Recógelo hoy en la sede, sin costo.",
    recogida_agotado: "Recogida en la sede cuando vuelva a haber.",
    factura: "Expedimos factura electrónica con tus datos.",
    credito: "¿A crédito? Lo tramitamos con Addi",
    credito_enlace: "por WhatsApp",
  },

  /* ── Inicio ─────────────────────────────────────────────────────────── */
  portada: {
    eyebrow: "Tienda de instrumentos · Taller propio",
    title: "Tu próximo\ninstrumento\nya está *afinado.*",
    description: "Guitarras, bajos, teclados y percusión que salen revisados de nuestro taller. Te asesora gente que toca, antes y después de comprar.",
    primary_btn_label: "Ver instrumentos",
    secondary_btn_label: "Ver accesorios",
    texto_del_sello: "Recién llegada · Calibrada en el taller ·",
    texto_lateral: "Desde 1998 · Instrumentos y taller",
  },
  familias: {
    eyebrow: "¿Qué quieres tocar?",
    title: "Elige por instrumento",
    intro: "Seis familias, una tecla para cada una. Si enciendes el sonido con el botón del parlante, arriba, suenan.",
    items: noItems,
  },
  promesas: {
    layout: "grid",
    items: [
      { icon: "truck", title: "Envío a todo el país", text: `Gratis desde $${NBSP}300.000. Llega en 2 a 5 días hábiles.` },
      { icon: "wrench", title: "Revisado en el taller", text: "Cada instrumento sale calibrado y afinado, listo para tocar." },
      { icon: "map-pin", title: "Recoge en la sede", text: "Compra en línea y pasa por él sin costo. También puedes probarlo." },
      { icon: "credit-card", title: "Pago seguro con Wompi", text: "Tarjetas, PSE, Nequi y corresponsales Bancolombia." },
    ],
  },
  vitrina: {
    eyebrow: "En vitrina",
    title: "Lo que más se está llevando",
    primary_btn_label: "Ver todo el catálogo",
    primary_btn_url: "/catalogo",
  },
  pasos: {
    eyebrow: "Taller de instrumentos",
    title: "Todo el tiempo del mundo para tu instrumento",
    intro: "Calibramos, reparamos y restauramos tu instrumento: calibración, electrónica, pre-amplificación, apantallado, pintura y restauración. Lo trae quien lo compró aquí y quien no.",
    cta_label: "Conocer el taller",
    items: [
      { title: "Pides el servicio aquí", text: "Eliges qué necesita, cómo nos llega y pagas el precio mínimo en la página." },
      { title: "Lo recibimos y lo revisamos", text: "Lo trae la transportadora o lo dejas en la sede. Un técnico lo diagnostica." },
      { title: "Si necesita algo más, te cotizamos", text: "Cada trabajo adicional llega como una cotización a tu orden. Tú decides si la aceptas." },
      { title: "Vuelve a casa sonando bien", text: "Lo probamos, te mandamos el video y sale de regreso. Todo queda en el historial de la orden." },
    ],
  },
  historia: {
    eyebrow: "Nuestra historia",
    title: "Tocando desde 1998",
    intro: "Empezamos con un mostrador, seis guitarras y un banco de trabajo al fondo. El banco creció hasta volverse taller y el mostrador, la tienda a la que vuelven los hijos de nuestros primeros clientes.",
    cta_label: "Leer la historia completa",
    texto_del_disco: "Nuevo Mundo Musical · Desde 1998 · Instrumentos y taller ·",
  },
  sede: {
    eyebrow: "Ven a probarlo",
    title: "Un instrumento se elige tocándolo",
    intro: "Pasa por la sede, prueba lo que quieras con calma y llévatelo calibrado. Si compras en línea, también puedes recogerlo aquí sin costo.",
    primary_btn_label: "Cómo llegar",
    secondary_btn_label: "Avisar que voy",
    nombre_de_la_sede: "Sede principal",
    horario: [
      { días: "Lunes a viernes", horas: "9:00 a. m. – 6:30 p. m." },
      { días: "Sábados", horas: "9:00 a. m. – 5:00 p. m." },
      { días: "Domingos y festivos", horas: "Cerrado" },
    ],
  },
  pie: {
    description: "Tienda de instrumentos musicales con taller propio. Guitarras, bajos, teclados, percusión, audio y accesorios, con asesoría de músicos.",
    columna_1: "Instrumentos",
    columna_2: "La tienda",
    columna_3: "Visítanos",
    // Mismo orden que los destinos de `FOOTER_LINKS` en components/layout/Footer.tsx
    enlaces: ["Nuestra historia", "Taller de instrumentos", "Accesorios", "Guitarra del Cerro", "Envíos y entregas", "Garantía", "Cambios y devoluciones", "Contacto"],
    nota_legal: "Pagos seguros con Wompi · Crédito con Addi · Expedimos factura electrónica.",
    aviso: "Versión de muestra: productos, precios y datos de contacto son de ejemplo.",
  },

  /* ── Taller ─────────────────────────────────────────────────────────── */
  taller_encabezado: {
    eyebrow: "Taller",
    title: "Todo el tiempo del *mundo* destinado a tu instrumento *musical*",
    description: "Calibramos, reparamos y restauramos tu instrumento. Empieza con una videollamada por Meet: nos lo muestras desde donde estés y te decimos qué necesita.",
    primary_btn_label: "Agenda tu cita por Meet",
    primary_btn_url: "/taller",
    secondary_btn_label: "Pide tu servicio",
    secondary_btn_url: "/taller#solicitud",
  },
  taller_meet: {
    eyebrow: "Empieza por aquí",
    title: "Agenda tu diagnóstico por Meet",
    description: `Eliges el día y la hora, te llega el enlace y un técnico revisa el instrumento contigo por videollamada. Cuesta $${NBSP}20.000 y se abona a la reparación.`,
    primary_btn_label: "Agendar por Meet",
    nota: "¿Estás cerca? En la sede el diagnóstico es gratis.",
    items: [
      { title: "Eliges fecha y hora", text: "En el formulario de abajo, con el instrumento que quieres revisar." },
      { title: "Te llega el enlace de Meet", text: "Después de pagar, al correo y al celular que dejaste." },
      { title: "Decides cómo sigue", text: "Te decimos qué necesita y cuánto cuesta. Lo envías o lo traes a la sede." },
    ],
  },
  taller_servicios: {
    eyebrow: "Servicios",
    title: "Lo que hacemos en nuestro banco de trabajo",
    intro: "Donde dice «desde», es el precio mínimo del servicio. Si el instrumento necesita algo más, te lo cotizamos antes de hacerlo.",
    // `id` une cada texto con el servicio de lib/workshop.ts (precio y reglas siguen en el código)
    items: [
      { id: "diagnostico", title: "Diagnóstico", text: `No sabes qué le pasa: lo revisamos y te decimos qué necesita. Gratis si lo traes a la sede; por videollamada cuesta $20.000 y se abona a la reparación.`, image_url: "" },
      { id: "cuerdas", title: "Cambio de cuerdas", text: "Instalamos las cuerdas que elijas y lo dejamos afinado. Solo en la sede.", image_url: "" },
      { id: "electronica", title: "Electrónica", text: "Pastillas, potenciómetros y salidas.", image_url: "" },
      { id: "preamplificacion", title: "Pre-amplificación", text: "Convierte tu instrumento acústico en electroacústico y hazte escuchar.", image_url: "" },
      { id: "calibracion-basica", title: "Calibración básica", text: "Calibración, nivelación de trastes (sin pulido), limpieza general e hidratación del diapasón.", image_url: "" },
      { id: "calibracion-pro", title: "Calibración Pro", text: "Todo lo de la básica, más polichado y pulido de trastes.", image_url: "" },
      { id: "violin", title: "Puesta a punto de violín", text: "Lo dejamos listo para tocar.", image_url: "" },
      { id: "apantallado", title: "Apantallado", text: "Blindaje de la electrónica para quitar zumbidos y ruido.", image_url: "" },
      { id: "pintura", title: "Pintura", text: "Acabado nuevo para tu instrumento.", image_url: "" },
      { id: "restauracion", title: "Restauración de acústicos", text: "Devolvemos a la vida instrumentos acústicos golpeados o guardados por años.", image_url: "" },
    ],
  },
  taller_orden: {
    eyebrow: "Pide el servicio",
    title: "Arma tu orden de taller",
    intro: "Elige el servicio, cuéntanos de tu instrumento y dinos cómo nos llega: lo traes a la sede o lo recoge una transportadora, desde cualquier ciudad de Colombia o desde otro país.",
    puntos: [
      "Pagas aquí el precio del servicio, si ya lo tiene, y los envíos.",
      "Si necesita algo más, te llega una cotización a la orden. Nada se hace sin que la aceptes.",
      "Todo queda en el historial: pagos, cotizaciones, guías y el precio final.",
    ],
  },
  taller_seguimiento: {
    eyebrow: "¿Ya tienes una orden?",
    title: "Mira cómo va tu instrumento",
    items: noItems,
  },

  /* ── Nosotros ───────────────────────────────────────────────────────── */
  nosotros_encabezado: {
    eyebrow: "Nosotros",
    title: "Una tienda de músicos, *para músicos*",
    intro: "Desde 1998 vendemos, calibramos y reparamos instrumentos. Esto es lo que hemos aprendido en el camino.",
    items: noItems,
  },
  nosotros_origen: {
    heading: "Empezó con seis guitarras",
    paragraphs: [
      "El primer local tenía un mostrador, seis guitarras colgadas y un banco de trabajo al fondo. En ese banco se cambiaban cuerdas y se enderezaban mástiles mientras el cliente esperaba con un tinto.",
      "El banco creció hasta volverse taller y el mostrador, la tienda a la que hoy vuelven los hijos de nuestros primeros clientes. Lo que no cambió es la costumbre: preguntar qué quieres tocar antes de mostrarte nada, y no entregar un instrumento sin haberlo revisado.",
    ],
  },
  nosotros_historia: {
    eyebrow: "Nuestra partitura",
    title: "Cinco compases de historia",
    items: [
      { año: "1998", title: "Un local y seis guitarras", text: "Abrimos con un mostrador, seis guitarras colgadas y un banco de trabajo al fondo." },
      { año: "2005", title: "El taller crece", text: "El banco del fondo se vuelve taller: llegan las restauraciones y la electrónica." },
      { año: "2014", title: "Segunda generación", text: "La familia sigue en el mostrador y suma teclados, percusión y audio." },
      { año: "2020", title: "Clases por videollamada", text: "Aprendimos a asesorar a distancia y a enviar instrumentos a todo el país." },
      { año: "Hoy", title: "La tienda en línea", text: "El mismo consejo de siempre, ahora también desde tu casa." },
    ],
  },
  nosotros_valores: {
    eyebrow: "Cómo trabajamos",
    title: "Tres cosas que no negociamos",
    layout: "grid",
    items: [
      { title: "Te atiende gente que toca", text: "Nadie aquí vende por comisión lo que no usaría. Preguntamos qué quieres tocar antes de mostrarte nada." },
      { title: "Nada sale sin revisar", text: "El instrumento pasa por el taller antes de la caja: cuerdas, altura, afinación." },
      { title: "Seguimos ahí después", text: "La primera calibración va por nuestra cuenta y el taller queda a la mano para lo que venga." },
    ],
  },

  /* ── Ayuda ──────────────────────────────────────────────────────────── */
  ayuda_encabezado: {
    eyebrow: "Ayuda",
    title: "Envíos, garantía y cambios",
    intro: "Lo que conviene saber antes de comprar, sin letra pequeña.",
    items: noItems,
  },
  ayuda_envios: {
    heading: "Envíos y entregas",
    paragraphs: [
      "Enviamos a todo el país. El pedido llega en 2 a 5 días hábiles después de confirmado el pago.",
      `El envío es gratis en compras desde $${NBSP}300.000. Por debajo de ese valor cuesta $${NBSP}18.000.`,
      "Puedes recoger tu pedido en la sede sin costo. Te avisamos por WhatsApp cuando esté listo.",
      "Todo instrumento se revisa y se afina en el taller antes de empacarlo.",
      "Si la caja llega golpeada, anótalo en la guía de la transportadora y escríbenos el mismo día con fotos.",
    ],
  },
  ayuda_garantia: {
    heading: "Garantía",
    paragraphs: [
      "Cada producto indica en su página cuántos meses de garantía tiene.",
      "La garantía cubre defectos de fabricación y la atiende nuestro propio taller.",
      "No cubre golpes, humedad, cuerdas, parches ni el desgaste normal por uso.",
      "Para hacerla efectiva basta con el número del pedido. Respondemos en un máximo de 15 días hábiles.",
    ],
  },
  ayuda_cambios: {
    heading: "Cambios y devoluciones",
    paragraphs: [
      "Si compraste en línea, tienes 5 días hábiles desde que recibes el pedido para retractarte de la compra.",
      "El producto debe volver sin uso, con su empaque y accesorios.",
      "Devolvemos el dinero por el mismo medio de pago en un máximo de 30 días calendario.",
      "Por higiene, no tienen cambio boquillas, cañas, armónicas ni audífonos intraurales una vez abiertos.",
    ],
  },
  ayuda_pagos: {
    heading: "Medios de pago",
    paragraphs: [
      "Los pagos en línea se procesan con Wompi: tarjetas de crédito y débito, PSE, Nequi y corresponsales Bancolombia.",
      "No guardamos los datos de tu tarjeta.",
      "En la sede también recibimos efectivo y datáfono.",
    ],
  },

  /* ── Contacto ───────────────────────────────────────────────────────── */
  contacto_encabezado: {
    eyebrow: "Contacto",
    title: "Hablemos de música",
    intro: "Para elegir un instrumento, cotizar para un colegio o una banda, o preguntar por un pedido.",
    layout: "grid",
    // Primero la tarjeta de WhatsApp y después la del correo
    items: [
      { title: "WhatsApp", text: "La forma más rápida. Respondemos en horario de la sede." },
      { title: "Correo", text: "Para cotizaciones de colegios, iglesias y academias." },
    ],
  },
  contacto_formulario: {
    title: "Déjanos tu mensaje",
  },

  /* ── Guitarra del Cerro ─────────────────────────────────────────────── */
  guitarra: {
    eyebrow: "Nuestra línea propia · Muy pronto",
    title: "Guitarra *del Cerro*",
    description: "La guitarra de Nuevo Mundo Musical. Estamos afinando los últimos detalles para presentarla aquí: modelos, maderas y precios.",
    primary_btn_label: "Avísame cuando salga",
    secondary_btn_label: "Ver guitarras disponibles",
    badge: "Próximamente",
  },
};

export type SiteContent = typeof DEFAULT_CONTENT;
export type SectionKey = keyof SiteContent;

/**
 * Cómo se llama cada sección en el panel (`label`, que también la identifica: no cambiarlo
 * una vez creada), de qué tipo es y en qué páginas de la tienda se ve. El orden es el del panel.
 */
export const SECTION_META: { key: SectionKey; label: string; type: CmsSectionType; views: StoreView[] }[] = [
  { key: "franja", label: "Franja superior", type: "TEXT_BLOCK", views: ["inicio", "taller", "nosotros", "ayuda", "contacto", "guitarra"] },
  { key: "portada", label: "Inicio · Portada", type: "CUSTOM", views: ["inicio"] },
  { key: "familias", label: "Inicio · Elige por instrumento", type: "CARDS", views: ["inicio"] },
  { key: "promesas", label: "Promesas de la tienda", type: "CARDS", views: ["inicio", "nosotros"] },
  { key: "vitrina", label: "Inicio · En vitrina", type: "CTA", views: ["inicio"] },
  { key: "pasos", label: "Taller · Cómo funciona", type: "CUSTOM", views: ["inicio", "taller"] },
  { key: "historia", label: "Inicio · Nuestra historia", type: "CUSTOM", views: ["inicio", "nosotros"] },
  { key: "sede", label: "Sede y horario", type: "CUSTOM", views: ["inicio", "nosotros", "contacto"] },
  { key: "taller_encabezado", label: "Taller · Encabezado", type: "CTA", views: ["taller"] },
  { key: "taller_meet", label: "Taller · Diagnóstico por Meet", type: "CUSTOM", views: ["taller"] },
  { key: "taller_servicios", label: "Taller · Servicios", type: "CUSTOM", views: ["taller"] },
  { key: "taller_orden", label: "Taller · Arma tu orden", type: "CUSTOM", views: ["taller"] },
  { key: "taller_seguimiento", label: "Taller · Seguimiento de la orden", type: "CARDS", views: ["taller"] },
  { key: "nosotros_encabezado", label: "Nosotros · Encabezado", type: "CARDS", views: ["nosotros"] },
  { key: "nosotros_origen", label: "Nosotros · Cómo empezó", type: "TEXT_BLOCK", views: ["nosotros"] },
  { key: "nosotros_historia", label: "Nosotros · Línea de tiempo", type: "CUSTOM", views: ["nosotros"] },
  { key: "nosotros_valores", label: "Nosotros · Cómo trabajamos", type: "CARDS", views: ["nosotros"] },
  { key: "ayuda_encabezado", label: "Ayuda · Encabezado", type: "CARDS", views: ["ayuda"] },
  { key: "ayuda_envios", label: "Ayuda · Envíos y entregas", type: "TEXT_BLOCK", views: ["ayuda"] },
  { key: "ayuda_garantia", label: "Ayuda · Garantía", type: "TEXT_BLOCK", views: ["ayuda"] },
  { key: "ayuda_cambios", label: "Ayuda · Cambios y devoluciones", type: "TEXT_BLOCK", views: ["ayuda"] },
  { key: "ayuda_pagos", label: "Ayuda · Medios de pago", type: "TEXT_BLOCK", views: ["ayuda"] },
  { key: "contacto_encabezado", label: "Contacto · Encabezado", type: "CARDS", views: ["contacto"] },
  { key: "contacto_formulario", label: "Contacto · Formulario", type: "CONTACT", views: ["contacto"] },
  { key: "guitarra", label: "Guitarra del Cerro", type: "CUSTOM", views: ["guitarra"] },
  { key: "ficha_producto", label: "Ficha de producto · Envío, factura y crédito", type: "CUSTOM", views: ["producto"] },
  { key: "pie", label: "Pie de página", type: "CUSTOM", views: ["inicio", "taller", "nosotros", "ayuda", "contacto", "guitarra"] },
];

/** Datos de contacto de EJEMPLO (los mismos de lib/site.ts), para la configuración del sitio en el CMS. */
export const DEFAULT_CONTACT = {
  contact_email: "hola@nuevomundomusical.co",
  contact_phone: "573000000000",
  // Primer renglón: dirección. Segundo: ciudad.
  contact_address: "Calle 00 # 00-00\nCiudad, Colombia",
  social_links: [
    { platform: "instagram", url: "https://instagram.com/" },
    { platform: "facebook", url: "https://facebook.com/" },
    { platform: "youtube", url: "https://youtube.com/" },
    { platform: "tiktok", url: "https://tiktok.com/" },
    { platform: "maps", url: "https://maps.google.com/?q=Nuevo+Mundo+Musical" },
  ],
};

type Json = unknown;
const isObject = (v: Json): v is Record<string, Json> => typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Pone lo que llega del panel sobre el respaldo, sin cambiar su forma: un texto solo se toma si es
 * texto, una lista si es lista (cada elemento con la forma del respaldo) y lo que falte se queda
 * con el valor del código. Así un contenido incompleto o raro nunca rompe la página.
 */
export function overlay<T>(fallback: T, incoming: Json): T {
  if (typeof fallback === "string") return (typeof incoming === "string" ? incoming : fallback) as T;
  if (Array.isArray(fallback)) {
    if (!Array.isArray(incoming)) return fallback;
    const model = fallback[0];
    if (model === undefined) return fallback; // lista que la tienda no usa (p. ej. `items: []`)
    return incoming.map((item, i) => overlay(fallback[i] ?? blank(model), item)) as T;
  }
  if (isObject(fallback)) {
    if (!isObject(incoming)) return fallback;
    const out: Record<string, Json> = {};
    for (const k of Object.keys(fallback)) out[k] = overlay(fallback[k], incoming[k]);
    return out as T;
  }
  return fallback;
}

/** Misma forma que `model` pero sin textos: molde de los elementos que el panel agregue. */
function blank<T>(model: T): T {
  if (typeof model === "string") return "" as T;
  if (Array.isArray(model)) return [] as T;
  if (isObject(model)) return Object.fromEntries(Object.keys(model).map((k) => [k, blank(model[k])])) as T;
  return model;
}

/** Texto de una etiqueta del panel → clave estable para compararla (sin tildes ni signos). */
export function labelKey(label: string): string {
  return label
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface CmsSectionRow {
  id: string;
  section_type: string;
  label: string | null;
  content: unknown;
}

/** Sección del CMS que se pudo ubicar en la tienda (para el editor visual). */
export interface PlacedSection {
  id: string;
  key: SectionKey;
  views: StoreView[];
}

/** Arma el contenido de la tienda con las secciones del panel; lo que no esté queda del respaldo. */
export function buildContent(rows: CmsSectionRow[]): { content: SiteContent; placed: PlacedSection[] } {
  const byLabel = new Map(rows.filter((r) => r.label).map((r) => [labelKey(r.label!), r]));
  const content = { ...DEFAULT_CONTENT } as Record<SectionKey, unknown>;
  const placed: PlacedSection[] = [];
  for (const meta of SECTION_META) {
    const row = byLabel.get(labelKey(meta.label));
    if (!row || row.section_type !== meta.type) continue;
    content[meta.key] = overlay(DEFAULT_CONTENT[meta.key], row.content);
    placed.push({ id: row.id, key: meta.key, views: meta.views });
  }
  return { content: content as SiteContent, placed };
}
