/**
 * Carga el catálogo de ejemplo (lib/catalog.ts) en el backend, en la empresa del
 * administrador que inicia sesión. Idempotente: lo que ya existe por nombre no se repite.
 *
 *   API_URL=http://localhost:3001/api/v1 ADMIN_EMAIL=... ADMIN_PASSWORD=... \
 *     node --experimental-strip-types scripts/seed-backend.mts
 */
import { families, products } from "../lib/catalog.ts";
import { site } from "../lib/site.ts";
import { DIAGNOSIS_VIRTUAL_PRICE, preampMics } from "../lib/workshop.ts";

const API = process.env.API_URL ?? "http://localhost:3001/api/v1";
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
/** SOLO_BASE=1: sin instrumentos ni micrófonos de ejemplo; solo familias, envío, Meet, horario y profesional. */
const onlyBase = process.env.SOLO_BASE === "1";
if (!email || !password) throw new Error("Faltan ADMIN_EMAIL y ADMIN_PASSWORD");

let token = "";
async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}), ...init.headers },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${init.method ?? "GET"} ${path} → ${res.status} ${text.slice(0, 300)}`);
  return (text ? JSON.parse(text) : null) as T;
}
const list = <T,>(r: unknown): T[] => (Array.isArray(r) ? r : ((r as Record<string, T[]>).products ?? (r as Record<string, T[]>).categories ?? (r as Record<string, T[]>).data ?? (r as Record<string, T[]>).items ?? [])) as T[];

const login = await api<Record<string, string>>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
token = login.access_token ?? login.accessToken;

// ---------- categorías (familias) y subcategorías (tipos)
interface Cat { id: string; name: string; parentId?: string | null; children?: Cat[]; subcategories?: Cat[] }
const flat = (cs: Cat[]): Cat[] => cs.flatMap((c) => [c, ...flat(c.children ?? c.subcategories ?? [])]);
let cats = flat(list<Cat>(await api("/categories")));
const ensureCat = async (name: string, parentId?: string) => {
  const found = cats.find((c) => c.name === name && (c.parentId ?? null) === (parentId ?? null));
  if (found) return found.id;
  const created = await api<Cat>("/categories", { method: "POST", body: JSON.stringify({ name, ...(parentId ? { parentId } : {}) }) });
  cats.push({ ...created, parentId: parentId ?? null });
  return created.id;
};

const familyId = new Map<string, string>();
const subId = new Map<string, string>();
for (const f of families) {
  const id = await ensureCat(f.label);
  familyId.set(f.id, id);
  for (const s of f.subfamilies ?? []) subId.set(`${f.id}/${s.id}`, await ensureCat(s.label, id));
}
console.log(`Categorías: ${familyId.size} familias, ${subId.size} tipos`);

// ---------- productos
const existing = new Set<string>();
for (let page = 1; ; page++) {
  const r = await api<unknown>(`/products?page=${page}&limit=100`);
  const rows = list<{ name: string }>(r);
  rows.forEach((p) => existing.add(p.name));
  if (rows.length < 100) break;
}
let made = 0;
for (const p of onlyBase ? [] : products) {
  if (existing.has(p.name)) continue;
  const sized = p.variants.length > 1;
  await api("/products", {
    method: "POST",
    body: JSON.stringify({
      name: p.name,
      categoryId: familyId.get(p.family),
      ...(p.sub && subId.has(`${p.family}/${p.sub}`) ? { subcategoryId: subId.get(`${p.family}/${p.sub}`) } : {}),
      baseCost: Math.round(p.price * 0.6),
      // Con descuento de ejemplo: el precio de lista es el «antes»; el descuento se crea aparte en el panel
      salePrice: p.price,
      variants: p.variants.map((v) => ({
        sku: sized ? `${p.ref}-${v.id}`.toUpperCase() : p.ref,
        attributes: sized ? { tamaño: v.name } : {},
        stockQuantity: v.stock,
      })),
    }),
  });
  made++;
}
console.log(`Productos: ${made} creados, ${products.length - made} ya existían`);

// ---------- cargos del checkout: categorías que la tienda no muestra como familia
// (lib/storefront/catalog.ts las reconoce por el nombre). El backend no cobra servicios por
// carrito, así que el micrófono de la pre-amplificación y el envío son productos.
const extras = [
  ...(onlyBase ? [] : preampMics).map((m) => ({ category: "Pre-amplificación", name: m.name, price: m.price, stock: 20, sku: `MIC-${m.id}`.toUpperCase() })),
  { category: "Envíos", name: "Envío a domicilio", price: site.shipping.flat, stock: 100000, sku: "ENVIO" },
];
let extraMade = 0;
for (const e of extras) {
  const categoryId = await ensureCat(e.category);
  if (existing.has(e.name)) continue;
  await api("/products", {
    method: "POST",
    body: JSON.stringify({ name: e.name, categoryId, baseCost: 0, salePrice: e.price, variants: [{ sku: e.sku, attributes: {}, stockQuantity: e.stock }] }),
  });
  extraMade++;
}
console.log(`Cargos del checkout: ${extraMade} creados`);

// ---------- taller: diagnóstico por Meet con reserva en línea (lib/storefront/booking.ts lo busca por nombre)
const MEET_SERVICE = "Diagnóstico por Meet";
let meetId = list<{ id: string; name: string }>(await api("/products?page=1&limit=100&type=SERVICE")).find((p) => p.name === MEET_SERVICE)?.id;
if (!meetId) {
  const created = await api<{ id: string }>("/products", {
    method: "POST",
    body: JSON.stringify({
      name: MEET_SERVICE,
      itemType: "SERVICE",
      baseCost: 0,
      salePrice: DIAGNOSIS_VIRTUAL_PRICE,
      serviceDetails: {
        durationMinutes: 30,
        bufferAfterMinutes: 10,
        allowOnlineBooking: true,
        autoConfirm: true,
        minLeadMinutes: 120,
        maxAdvanceDays: 30,
        locationType: "REMOTE",
        description: "Videollamada con un técnico del taller: revisamos tu instrumento y te decimos qué necesita. Se abona a la reparación.",
      },
    }),
  });
  meetId = created.id;
  console.log("Servicio «Diagnóstico por Meet» creado");
}

// Horario de ejemplo: lunes a viernes 9–18, sábado 9–14
const hours = list<unknown>(await api("/business-hours"));
if (hours.length === 0) {
  await api("/business-hours", {
    method: "PUT",
    body: JSON.stringify({ hours: [1, 2, 3, 4, 5].map((weekday) => ({ weekday, opensAt: "09:00", closesAt: "18:00" })).concat([{ weekday: 6, opensAt: "09:00", closesAt: "14:00" }]) }),
  });
  console.log("Horario del negocio creado");
}

const staff = list<{ id: string; name: string }>(await api("/staff"));
if (!staff.some((m) => m.name === "Taller")) {
  await api("/staff", { method: "POST", body: JSON.stringify({ name: "Taller", color: "#c4862a", acceptsOnlineBooking: true, serviceIds: [meetId] }) });
  console.log("Profesional «Taller» creado");
}
