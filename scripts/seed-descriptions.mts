/**
 * Pasa al panel la descripción y la ficha técnica de ejemplo (lib/catalog.ts) de los productos
 * que se llaman igual, para que el cliente las edite desde «Productos». Solo rellena lo que está
 * vacío: nunca pisa un texto ya escrito en el panel. No toca precio, variantes ni categoría.
 *
 *   API_URL=https://.../api/v1 ADMIN_EMAIL=... ADMIN_PASSWORD=... \
 *     node --experimental-strip-types scripts/seed-descriptions.mts
 */
import { products } from "../lib/catalog.ts";

const API = process.env.API_URL ?? "http://localhost:3001/api/v1";
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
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

const login = await api<Record<string, string>>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
token = login.access_token ?? login.accessToken;

interface PanelProduct {
  id: string;
  name: string;
  itemType: string;
  baseCost: number;
  salePrice: number;
  description?: string | null;
  specs?: { label: string; value: string }[];
  productTaxes?: { id: string }[];
}
const all: PanelProduct[] = [];
for (let page = 1; ; page += 1) {
  const res = await api<{ products: PanelProduct[]; totalPages?: number }>(`/products?page=${page}&limit=50`);
  all.push(...(res.products ?? []));
  if (!res.totalPages || page >= res.totalPages) break;
}
if (all.length && !("specs" in all[0])) throw new Error("Este backend aún no guarda descripción ni ficha técnica (falta desplegarlo).");

const editorial = new Map(products.map((p) => [p.name.trim().toLowerCase(), p]));
const filled: string[] = [];
const kept: string[] = [];
for (const p of all) {
  if (p.itemType !== "PRODUCT") continue;
  const ed = editorial.get(p.name.trim().toLowerCase());
  if (!ed) continue;
  const needsDescription = !p.description?.trim() && !!ed.description;
  const needsSpecs = !(p.specs?.length) && ed.specs.length > 0;
  if (!needsDescription && !needsSpecs) {
    kept.push(p.name);
    continue;
  }
  await api(`/products/${p.id}`, {
    method: "PUT",
    body: JSON.stringify({
      name: p.name,
      baseCost: p.baseCost,
      salePrice: p.salePrice,
      taxIds: (p.productTaxes ?? []).map((t) => t.id),
      ...(needsDescription ? { description: ed.description } : {}),
      ...(needsSpecs ? { specs: ed.specs.map(([label, value]) => ({ label, value })) } : {}),
    }),
  });
  filled.push(p.name);
}
console.log(`Descripción y ficha técnica: ${filled.length} productos rellenados, ${kept.length} ya las tenían`);
for (const name of filled) console.log(`  · ${name}`);
