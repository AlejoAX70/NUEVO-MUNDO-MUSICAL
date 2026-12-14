import { totalStock, type Family, type Product } from "./catalog";
import { workshopServices, type PreampMic } from "./workshop";

/**
 * Buscador de la tienda. Todo ocurre en el navegador sobre el catálogo que ya cargó la página
 * (instrumentos, familias, tipos, servicios del taller y páginas), así que responde al teclear.
 * Ignora tildes y mayúsculas, acepta plurales, palabras incompletas y un error de tecleo, y
 * entiende algunos sinónimos («piano» → teclados, «parlante» → audio).
 */

export type SearchKind = "product" | "category" | "service" | "page";

export interface SearchHit {
  kind: SearchKind;
  id: string;
  title: string;
  subtitle: string;
  href: string;
  score: number;
  product?: Product;
  family?: Family;
}

export interface SearchResults {
  products: SearchHit[];
  categories: SearchHit[];
  services: SearchHit[];
  pages: SearchHit[];
  total: number;
}

export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Quita el plural para que «tiples» encuentre «tiple» y «bajos», «bajo». */
const stem = (w: string) => (w.length > 4 && w.endsWith("es") ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w);

const SYNONYMS: Record<string, string[]> = {
  piano: ["teclado"],
  organeta: ["teclado"],
  sintetizador: ["teclado"],
  parlante: ["audio", "cabina", "monitor"],
  bafle: ["audio", "cabina"],
  amplificador: ["audio", "ampli"],
  ampli: ["amplificador"],
  microfono: ["audio", "pre amplificacion", "preamp"],
  tambor: ["percusion", "bateria"],
  cajon: ["percusion"],
  platillo: ["percusion", "bateria"],
  baqueta: ["baquetas", "percusion"],
  electrica: ["electricas", "electrica"],
  estuche: ["funda"],
  forro: ["funda"],
  encordado: ["cuerdas"],
  pua: ["pick", "plumilla", "accesorios"],
  plumilla: ["pua", "pick"],
  arreglo: ["reparacion", "taller", "calibracion"],
  reparar: ["reparacion", "taller", "restauracion"],
  reparacion: ["taller", "restauracion", "calibracion"],
  mantenimiento: ["calibracion", "taller"],
  domicilio: ["envio"],
  despacho: ["envio"],
  devolucion: ["garantia", "cambio"],
  credito: ["addi"],
  cuotas: ["addi"],
  ubicacion: ["sede", "direccion"],
  horario: ["sede"],
  telefono: ["contacto", "whatsapp"],
};

function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < best) best = cur[j];
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

/** Qué tan bien coincide una palabra buscada con una palabra del texto: 0 (nada) a 1 (exacta). */
function wordMatch(token: string, word: string): number {
  if (word === token) return 1;
  const ts = stem(token);
  const ws = stem(word);
  if (ws === ts) return 0.95;
  if (word.startsWith(token) || ws.startsWith(ts)) return 0.8;
  if (token.length >= 3 && word.includes(token)) return 0.5;
  // Un error de tecleo en palabras de 5 letras o más; dos, en las de 9 o más
  if (ts.length >= 5) {
    const max = ts.length >= 9 ? 2 : 1;
    if (distance(ts, ws, max) <= max) return 0.4;
    if (ws.length > ts.length && distance(ts, ws.slice(0, ts.length), max) <= max) return 0.3;
  }
  return 0;
}

interface Field {
  words: string[];
  weight: number;
}

interface Doc {
  hit: Omit<SearchHit, "score">;
  fields: Field[];
  /** Empuja hacia arriba lo que se puede comprar hoy */
  boost: number;
}

const field = (text: string | undefined, weight: number): Field => ({ words: text ? normalize(text).split(" ").filter(Boolean) : [], weight });

function scoreDoc(doc: Doc, tokens: string[]): number {
  let total = 0;
  for (const token of tokens) {
    const options = [token, ...(SYNONYMS[stem(token)] ?? SYNONYMS[token] ?? []).flatMap((s) => s.split(" "))];
    let best = 0;
    options.forEach((opt, oi) => {
      for (const f of doc.fields) {
        for (let wi = 0; wi < f.words.length; wi++) {
          const w = f.words[wi];
          // Un sinónimo vale un poco menos que la palabra escrita; la primera palabra del texto
          // vale un poco más («guitarra» trae antes las guitarras que el «amplificador de guitarra»)
          const m = wordMatch(opt, w) * f.weight * (oi === 0 ? 1 : 0.6) * (wi === 0 ? 1.15 : 1);
          if (m > best) best = m;
        }
      }
    });
    // Todas las palabras deben aparecer: «guitarra roja» no trae cualquier guitarra
    if (best === 0) return 0;
    total += best;
  }
  return total * doc.boost;
}

const PAGES: { id: string; title: string; subtitle: string; href: string; keywords: string }[] = [
  { id: "taller", title: "Taller", subtitle: "Calibración, reparación y restauración", href: "/taller", keywords: "taller luthier reparacion arreglo calibracion restauracion servicio tecnico" },
  { id: "meet", title: "Diagnóstico por Meet", subtitle: "Agenda una videollamada con el taller", href: "/taller", keywords: "diagnostico meet videollamada cita agendar virtual revision" },
  { id: "cerro", title: "Guitarra del Cerro", subtitle: "Nuestra línea propia", href: "/guitarra-del-cerro", keywords: "guitarra del cerro linea propia marca" },
  { id: "envios", title: "Envíos y entregas", subtitle: "Tiempos, costos y envío gratis", href: "/ayuda", keywords: "envio envios entrega flete transportadora gratis tiempos ayuda preguntas" },
  { id: "garantia", title: "Garantía y cambios", subtitle: "Qué cubre y cómo pedirla", href: "/ayuda", keywords: "garantia cambio devolucion reembolso ayuda" },
  { id: "pagos", title: "Pagos, factura y crédito", subtitle: "Factura electrónica y crédito con Addi", href: "/ayuda", keywords: "pago pagos factura electronica addi credito cuotas tarjeta pse" },
  { id: "contacto", title: "Contacto y sede", subtitle: "Dirección, horario y WhatsApp", href: "/contacto", keywords: "contacto sede direccion horario whatsapp telefono correo tienda mapa" },
  { id: "nosotros", title: "Nuestra historia", subtitle: "Quiénes somos", href: "/nosotros", keywords: "nosotros historia quienes somos equipo" },
];

export interface SearchSource {
  products: Product[];
  families: Family[];
  mics: PreampMic[];
}

export function buildIndex({ products, families, mics }: SearchSource): Doc[] {
  const docs: Doc[] = [];
  const familyOf = new Map(families.map((f) => [f.id, f]));

  for (const p of products) {
    const fam = familyOf.get(p.family);
    const sub = fam?.subfamilies?.find((s) => s.id === p.sub);
    docs.push({
      hit: { kind: "product", id: p.slug, title: p.name, subtitle: [p.brand, p.type].filter(Boolean).join(" · "), href: `/producto/${p.slug}`, product: p, family: fam },
      boost: totalStock(p) > 0 ? 1 : 0.7,
      fields: [
        field(p.name, 10),
        field(p.ref, 9),
        field(p.brand, 7),
        field(p.type, 7),
        field(sub?.label, 6),
        field(fam ? `${fam.label} ${fam.short}` : "", 4),
        field(p.variants.map((v) => v.name).join(" "), 3),
        field(p.blurb, 3),
        field(p.specs.map(([k, v]) => `${k} ${v}`).join(" "), 2),
        field(p.includes.join(" "), 1.5),
        field(p.description, 1),
      ],
    });
  }

  for (const f of families) {
    docs.push({
      hit: { kind: "category", id: f.id, title: f.label, subtitle: f.blurb, href: `/catalogo?familia=${f.id}`, family: f },
      boost: 1,
      fields: [field(f.label, 10), field(f.short, 9), field(f.blurb, 3), field(f.guide, 1)],
    });
    for (const s of f.subfamilies ?? []) {
      docs.push({
        hit: { kind: "category", id: `${f.id}/${s.id}`, title: s.label, subtitle: `En ${f.label.toLowerCase()}`, href: `/catalogo?familia=${f.id}&tipo=${s.id}`, family: f },
        boost: 1,
        fields: [field(s.label, 10), field(f.label, 2)],
      });
    }
  }

  for (const s of workshopServices) {
    docs.push({
      hit: { kind: "service", id: s.id, title: s.name, subtitle: s.text, href: `/taller?servicio=${s.id}#solicitud` },
      boost: 1,
      fields: [field(s.name, 10), field(s.text, 3), field("taller servicio", 1)],
    });
  }
  for (const m of mics) {
    docs.push({
      hit: { kind: "service", id: `mic-${m.id}`, title: `Micrófono ${m.name}`, subtitle: `Pre-amplificación. ${m.text}`, href: "/taller?servicio=preamplificacion#solicitud" },
      boost: 1,
      fields: [field(m.name, 9), field(m.text, 3), field("microfono pre amplificacion preamp electroacustica", 4)],
    });
  }

  for (const p of PAGES) {
    docs.push({ hit: { kind: "page", id: p.id, title: p.title, subtitle: p.subtitle, href: p.href }, boost: 1, fields: [field(p.title, 9), field(p.keywords, 6), field(p.subtitle, 3)] });
  }
  return docs;
}

export function search(index: Doc[], query: string): SearchResults {
  const tokens = normalize(query).split(" ").filter(Boolean).slice(0, 8);
  const empty: SearchResults = { products: [], categories: [], services: [], pages: [], total: 0 };
  if (!tokens.length) return empty;
  const hits: SearchHit[] = [];
  for (const doc of index) {
    const score = scoreDoc(doc, tokens);
    if (score > 0) hits.push({ ...doc.hit, score });
  }
  hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, "es"));
  const of = (kind: SearchKind) => hits.filter((h) => h.kind === kind);
  return { products: of("product"), categories: of("category"), services: of("service"), pages: of("page"), total: hits.length };
}

export type SearchIndex = Doc[];
