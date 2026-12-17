import { cache } from "react";
import { families as localFamilies, products as localProducts, type Family, type Product, type Variant } from "@/lib/catalog";
import { site } from "@/lib/site";
import { preampMics as localMics, type PreampMic } from "@/lib/workshop";
import { storefrontConnected, storefrontFetch } from "./server";
import type { ApiBannerLink, ApiBanners, ApiCatalogPage, ApiCategory, ApiProduct, ApiService, ApiStoreInfo } from "./types";

export interface CatalogData {
  /** `true` = datos del panel; `false` = catálogo de ejemplo del repo */
  connected: boolean;
  families: Family[];
  products: Product[];
  paymentsEnabled: boolean;
  /** Micrófonos de la pre-amplificación (categoría «Pre-amplificación» del panel) */
  mics: PreampMic[];
  /** Cargo del envío a domicilio (producto «Envío a domicilio» de la categoría «Envíos») */
  shipping: { productId?: string; variantId?: string; price: number };
  /** Diagnóstico por videollamada con reserva en línea (el servicio virtual del panel), si existe */
  meet: { serviceId: string; price: number; durationMinutes: number; maxAdvanceDays: number } | null;
  /** Banners del panel que se ven hoy: avisos de la franja superior y ventana emergente */
  banners: StoreBanners;
}

export interface StoreBanners {
  bar: { id: string; message: string; href: string; target: string }[];
  modal: { id: string; imageUrl: string; alt: string; href: string; target: string } | null;
}

const NO_BANNERS: StoreBanners = { bar: [], modal: null };

/**
 * Categorías del panel que NO son familias de la tienda: son cargos que se suman en el checkout.
 * El backend no cobra servicios por carrito, así que el micrófono y el envío son productos.
 */
const MICS_CATEGORY = "pre-amplificacion";
const SHIPPING_CATEGORY = "envios";
const HIDDEN_CATEGORIES = new Set([MICS_CATEGORY, SHIPPING_CATEGORY]);

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/**
 * El backend guarda lo comercial (nombre, precio, existencias, variantes, categoría, fotos).
 * La descripción y la ficha técnica se escriben en el panel («Productos» → paso básico); si están
 * vacías y el producto se llama igual que uno de `lib/catalog.ts`, se toma el texto de ejemplo de ahí.
 * Qué incluye y la ilustración siguen saliendo solo del repo, por nombre.
 */
const editorialByName = new Map(localProducts.map((p) => [p.name.trim().toLowerCase(), p]));
const familyByName = new Map(localFamilies.map((f) => [f.label.trim().toLowerCase(), f]));

function mapFamilies(cats: ApiCategory[]): Family[] {
  const mapped = cats.filter((c) => !HIDDEN_CATEGORIES.has(slugify(c.name))).map<Family>((c) => {
    const local = familyByName.get(c.name.trim().toLowerCase());
    const localSubs = new Map((local?.subfamilies ?? []).map((s) => [s.label.trim().toLowerCase(), s]));
    return {
      id: local?.id ?? slugify(c.name),
      label: c.name,
      short: local?.short ?? c.name,
      art: local?.art ?? "acustica",
      blurb: local?.blurb ?? "",
      guide: local?.guide ?? "",
      // La API no garantiza el orden: primero el del diseño, lo nuevo después por nombre
      subfamilies: c.subcategories
        .map((s) => ({ id: localSubs.get(s.name.trim().toLowerCase())?.id ?? slugify(s.name), label: s.name }))
        .sort((a, b) => {
          const order = (id: string) => {
            const i = (local?.subfamilies ?? []).findIndex((l) => l.id === id);
            return i === -1 ? 999 : i;
          };
          return order(a.id) - order(b.id) || a.label.localeCompare(b.label, "es");
        }),
    };
  });
  // El orden de las familias conocidas es el del diseño; las nuevas van al final
  const order = (f: Family) => {
    const i = localFamilies.findIndex((l) => l.id === f.id);
    return i === -1 ? 999 : i;
  };
  return mapped.sort((a, b) => order(a) - order(b) || a.label.localeCompare(b.label, "es"));
}

function variantName(attributes: Record<string, unknown>, sku: string) {
  const values = Object.values(attributes ?? {})
    .map((v) => (v && typeof v === "object" ? ((v as { nombre?: string; name?: string }).nombre ?? (v as { name?: string }).name) : v))
    .filter((v): v is string | number => typeof v === "string" || typeof v === "number");
  return values.length ? values.join(" · ") : sku;
}

/** Las tres fotos del panel en su orden (primera, segunda, tercera). */
function productPhotos(p: ApiProduct): string[] | undefined {
  const urls = [...(p.images?.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder).map((i) => i.url).filter(Boolean).slice(0, 3);
  if (!urls.length) return p.images?.primary ? [p.images.primary] : undefined;
  return urls;
}

function mapProduct(p: ApiProduct, families: Family[], taken: Set<string>): Product {
  const ed = editorialByName.get(p.name.trim().toLowerCase());
  const family = families.find((f) => f.label === p.category?.name);
  const sub = family?.subfamilies?.find((s) => s.label === p.subcategory?.name);

  let slug = ed?.slug ?? slugify(p.name);
  if (taken.has(slug)) slug = `${slug}-${p.id.slice(0, 6)}`;
  taken.add(slug);

  const hex = ed?.variants[0]?.hex ?? "#c98b3c";
  // Variantes en orden estable (la API no lo garantiza): por SKU
  const apiVariants = [...p.variants].sort((a, b) => a.sku.localeCompare(b.sku, "es", { numeric: true }));
  const variants: Variant[] = apiVariants.map((v) => ({
    id: v.id,
    name: p.variants.length > 1 ? variantName(v.attributes, v.sku) : "Único",
    hex,
    stock: v.stock,
    ...(v.priceOverride ? { price: v.priceOverride.amount } : {}),
  }));

  return {
    id: p.id,
    slug,
    name: p.name,
    ref: ed?.ref ?? apiVariants[0]?.sku ?? "",
    brand: ed?.brand ?? "",
    family: family?.id ?? "",
    sub: sub?.id,
    type: ed?.type ?? p.subcategory?.name ?? p.category?.name ?? "",
    art: ed?.art ?? family?.art ?? "acustica",
    price: p.price.amount,
    compareAt: p.price.originalAmount,
    level: ed?.level ?? "principiante",
    isNew: ed ? ed.isNew : Date.now() - new Date(p.createdAt).getTime() < 21 * 86_400_000,
    hasDemo: ed?.hasDemo,
    photo: p.images?.primary,
    photos: productPhotos(p),
    variants: variants.length ? variants : [{ id: "sin-variante", name: "Único", hex, stock: 0 }],
    blurb: ed?.blurb ?? "",
    // Lo escrito en el panel manda; si está vacío queda el texto de ejemplo del repo (por nombre).
    description: p.description?.trim() || ed?.description || "",
    specs: p.specs?.length ? p.specs.map((s): [string, string] => [s.label, s.value]) : (ed?.specs ?? []),
    includes: ed?.includes ?? [],
    complements: ed?.complements ?? [],
    warrantyMonths: ed?.warrantyMonths ?? 0,
  };
}

async function fetchAllProducts(): Promise<ApiProduct[]> {
  const all: ApiProduct[] = [];
  for (let page = 1; page <= 40; page++) {
    const r = await storefrontFetch<ApiCatalogPage>(`/catalog?page=${page}&limit=50`);
    all.push(...r.products);
    if (!r.pagination.hasNext) break;
  }
  return all;
}

/**
 * Catálogo completo de la tienda. Con el backend conectado viene del panel (ISR de 60 s,
 * y al instante cuando el backend llama a `/api/revalidate`); sin conectar, el de ejemplo.
 * Si la API falla se lanza el error: Next sigue sirviendo la última versión buena.
 */
export const loadCatalog = cache(async (): Promise<CatalogData> => {
  if (!storefrontConnected) return { connected: false, families: localFamilies, products: localProducts, paymentsEnabled: false, mics: localMics, shipping: { price: site.shipping.flat }, meet: null, banners: NO_BANNERS };
  const [cats, apiProducts, info, services, apiBanners] = await Promise.all([
    storefrontFetch<{ categories: ApiCategory[] }>("/categories"),
    fetchAllProducts(),
    storefrontFetch<ApiStoreInfo>("/store-info"),
    storefrontFetch<{ services: ApiService[] }>("/services"),
    // Los banners son opcionales: si esa lectura falla, la tienda sale sin ellos
    storefrontFetch<ApiBanners>("/banners").catch(() => ({}) as ApiBanners),
  ]);
  // El diagnóstico por Meet es el servicio virtual con reserva en línea (si hay varios, el que diga «Meet» o «diagnóstico»)
  const remote = services.services.filter((s) => s.locationType === "REMOTE");
  const meetService = remote.find((s) => /meet|diagn/i.test(s.name)) ?? remote[0];
  const meet = meetService ? { serviceId: meetService.id, price: meetService.price.amount, durationMinutes: meetService.durationMinutes, maxAdvanceDays: meetService.booking.maxAdvanceDays } : null;
  const families = mapFamilies(cats.categories);
  const taken = new Set<string>();
  const inCategory = (slug: string) => apiProducts.filter((p) => p.category && slugify(p.category.name) === slug);
  const products = apiProducts
    .filter((p) => !p.category || !HIDDEN_CATEGORIES.has(slugify(p.category.name)))
    .map((p) => mapProduct(p, families, taken))
    .filter((p) => p.family);

  // Micrófonos: nombre, precio y existencias del panel; el texto corto sale del ejemplo si se llama igual
  const mics = inCategory(MICS_CATEGORY)
    .filter((p) => p.inStock && p.variants[0])
    .map<PreampMic>((p) => {
      const local = localMics.find((m) => m.name.trim().toLowerCase() === p.name.trim().toLowerCase());
      return { id: local?.id ?? slugify(p.name), name: p.name, text: local?.text ?? "", price: p.price.amount, photo: local?.photo, productId: p.id, variantId: p.variants[0].id };
    })
    .sort((a, b) => a.price - b.price);

  const ship = inCategory(SHIPPING_CATEGORY).find((p) => p.variants[0]);
  const shipping = ship ? { productId: ship.id, variantId: ship.variants[0].id, price: ship.price.amount } : { price: site.shipping.flat };

  // Destino de cada banner: el producto, la familia o el tipo que el panel enlazó
  const link = (b: ApiBannerLink): { href: string; target: string } => {
    if (b.linkType === "PRODUCT" && b.productId) {
      const product = products.find((p) => p.id === b.productId);
      if (product) return { href: `/producto/${product.slug}`, target: product.name };
      const service = services.services.find((s) => s.id === b.productId);
      if (service) return { href: "/taller", target: service.name };
    }
    if (b.linkType === "CATEGORY" && b.categoryId) {
      for (const c of cats.categories) {
        const family = families.find((f) => f.label === c.name);
        if (!family) continue;
        if (c.id === b.categoryId) return { href: `/catalogo?familia=${family.id}`, target: family.label };
        const sub = c.subcategories.find((s) => s.id === b.categoryId);
        const subfamily = sub && family.subfamilies?.find((s) => s.label === sub.name);
        if (subfamily) return { href: `/catalogo?familia=${family.id}&tipo=${subfamily.id}`, target: subfamily.label };
      }
    }
    return { href: "/catalogo", target: "el catálogo" };
  };
  const banners: StoreBanners = {
    bar: (apiBanners.persistent ?? []).filter((b) => b.message?.trim()).map((b) => ({ id: b.id, message: b.message!.trim(), ...link(b) })),
    modal: apiBanners.modal?.imageUrl ? { id: apiBanners.modal.id, imageUrl: apiBanners.modal.imageUrl, alt: apiBanners.modal.altText?.trim() || "Promoción", ...link(apiBanners.modal) } : null,
  };

  return { connected: true, families, products, paymentsEnabled: info.paymentsEnabled, mics, shipping, meet, banners };
});
