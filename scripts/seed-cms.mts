/**
 * Crea en el CMS del panel el sitio con los textos de la tienda (portada, franja superior, taller,
 * nosotros, ayuda, contacto, Guitarra del Cerro y pie) para que la empresa los edite desde
 * «Contenido web», con el editor visual. Los textos iniciales son los de lib/cms/sections.ts.
 *
 * Idempotente: lo que ya existe (sitio, página, cada sección por su nombre, cada dato de contacto
 * ya lleno) NO se toca, así que se puede repetir sin pisar lo que la empresa haya cambiado.
 *
 * Lo corre un DUEÑO DEL SISTEMA (super admin de la plataforma): solo él puede crear sitios,
 * páginas y secciones. El script entra a la empresa con «entrar como» (queda en el historial
 * del equipo con el motivo) y deja el sitio en modo «solo contenido».
 *
 *   API_URL=https://<api>/api/v1 \
 *   ADMIN_EMAIL=<super admin> ADMIN_PASSWORD=<su clave> \
 *   SITE_URL=https://<dominio público de la tienda> \
 *     node --experimental-strip-types scripts/seed-cms.mts
 *
 * Variables:
 *   API_URL         Base del API con /api/v1 (por defecto http://localhost:3001/api/v1)
 *   ADMIN_EMAIL     Correo del super admin                                    (obligatoria)
 *   ADMIN_PASSWORD  Su contraseña                                             (obligatoria)
 *   COMPANY_ID      Empresa donde se crea el sitio. Opcional: sin ella se busca por nombre
 *                   (COMPANY_NAME, por defecto «Nuevo Mundo Musical»)
 *   SITE_URL        Dirección pública de la tienda, sin ruta. Con ella el editor muestra el sitio
 *                   (`/cms-preview`) y el backend le avisa al publicar (`/api/revalidate`).
 *                   Opcional: si falta, no se cambia la que tenga el sitio.
 *   ACTUALIZAR=1    Vuelve a poner los textos del código en las secciones que ya existen
 *                   (pisa lo publicado y los borradores). Solo para rehacer la carga.
 *
 * Requisito de la tienda: la empresa debe tener UN solo sitio activo en el CMS (o la llave de la
 * tienda enlazada a este), porque el Storefront API resuelve el sitio por la llave.
 */
import { CMS_PAGE_SLUG, DEFAULT_CONTACT, DEFAULT_CONTENT, SECTION_META, labelKey } from "../lib/cms/sections.ts";

const API = (process.env.API_URL ?? "http://localhost:3001/api/v1").replace(/\/+$/, "");
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
let companyId = process.env.COMPANY_ID;
const companyName = process.env.COMPANY_NAME?.trim() || "Nuevo Mundo Musical";
const siteUrl = process.env.SITE_URL?.trim().replace(/\/+$/, "");
const overwrite = process.env.ACTUALIZAR === "1";
if (!email || !password) throw new Error("Faltan ADMIN_EMAIL y ADMIN_PASSWORD");
if (siteUrl && !/^https?:\/\//.test(siteUrl)) throw new Error("SITE_URL debe empezar por http:// o https://");

const SITE = { name: "Nuevo Mundo Musical", slug: "nuevo-mundo-musical", description: "Textos de la tienda en línea" };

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
const post = <T,>(path: string, body?: unknown) => api<T>(path, { method: "POST", ...(body === undefined ? {} : { body: JSON.stringify(body) }) });

// ---------- sesión: super admin → entra como la empresa
const login = await api<Record<string, string>>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
token = login.access_token ?? login.accessToken;
// Sin COMPANY_ID se busca la empresa por su nombre (COMPANY_NAME, por defecto «Nuevo Mundo Musical»)
if (!companyId) {
  const tenants = await api<{ data: { companyId: string; name: string }[] }>("/platform/tenants?limit=100");
  const found = tenants.data.filter((t) => t.name.trim().toLowerCase() === companyName.toLowerCase());
  if (found.length !== 1) throw new Error(`Hay ${found.length} empresas llamadas «${companyName}»: pasa COMPANY_ID`);
  companyId = found[0].companyId;
  console.log(`Empresa: ${found[0].name}`);
}
const asCompany = await post<Record<string, string>>("/platform/auth/impersonate", { companyId, reason: "Carga inicial de los textos del sitio en el CMS" });
token = asCompany.accessToken ?? asCompany.access_token;
if (!token) throw new Error("No se obtuvo la sesión de la empresa");

// ---------- sitio
interface Site { id: string; slug: string; name: string; status: string; editMode?: string; publicUrl?: string | null }
const sites = (await api<{ data: Site[] }>("/cms/sites")).data;
let site = sites.find((s) => s.slug === SITE.slug);
if (!site) {
  if (sites.length > 0) {
    throw new Error(
      `La empresa ya tiene otro sitio en el CMS (${sites.map((s) => `«${s.name}»`).join(", ")}). La tienda necesita uno solo: ` +
        `renombra su slug a «${SITE.slug}» o desactívalo, y vuelve a correr la carga.`,
    );
  }
  site = await post<Site>("/cms/sites", SITE);
  console.log(`Sitio «${SITE.name}» creado`);
} else {
  console.log(`Sitio «${site.name}» ya existía`);
}
const siteId = site.id;

// ---------- página que guarda todas las secciones
interface Page { id: string; slug: string; status: string }
const pages = (await api<{ data: Page[] }>(`/cms/sites/${siteId}/pages?limit=100`)).data;
let page = pages.find((p) => p.slug === CMS_PAGE_SLUG);
if (!page) {
  page = await post<Page>(`/cms/sites/${siteId}/pages`, {
    slug: CMS_PAGE_SLUG,
    admin_title: "Textos de la tienda",
    admin_description: "Todos los textos de la tienda: inicio, taller, nosotros, ayuda, contacto, Guitarra del Cerro, franja superior y pie.",
    show_in_nav: false,
  });
  console.log("Página «Textos de la tienda» creada");
}
const pageId = page.id;

// ---------- secciones (una por bloque de la tienda; el nombre las identifica)
interface Section { id: string; label: string | null; section_type: string; version: number }
const base = `/cms/sites/${siteId}/pages/${pageId}/sections`;
const existing = new Map((await api<{ data: Section[] }>(base)).data.filter((s) => s.label).map((s) => [labelKey(s.label!), s]));
let made = 0;
let updated = 0;
for (const [i, meta] of SECTION_META.entries()) {
  const content = DEFAULT_CONTENT[meta.key];
  const found = existing.get(labelKey(meta.label));
  if (!found) {
    await post(base, { section_type: meta.type, label: meta.label, content, display_order: (i + 1) * 10 });
    made++;
  } else if (found.section_type !== meta.type) {
    console.warn(`OJO: «${meta.label}» existe con tipo ${found.section_type} y la tienda espera ${meta.type}: la tienda usará el texto del código.`);
  } else if (overwrite) {
    await api(`${base}/${found.id}`, { method: "PATCH", body: JSON.stringify({ content }) });
    updated++;
  }
}
console.log(`Secciones: ${made} creadas, ${SECTION_META.length - made} ya existían${overwrite ? `, ${updated} vueltas al texto del código` : ""}`);

// La tienda solo lee páginas publicadas
if (page.status !== "published") {
  await post(`/cms/sites/${siteId}/pages/${pageId}/publish`);
  console.log("Página publicada");
}

// ---------- datos de contacto y redes: solo lo que esté vacío
const config = await api<Record<string, unknown>>(`/cms/sites/${siteId}/config`);
const missing: Record<string, unknown> = {};
for (const key of ["contact_email", "contact_phone", "contact_address"] as const) {
  if (!config[key]) missing[key] = DEFAULT_CONTACT[key];
}
if (!Array.isArray(config.social_links) || config.social_links.length === 0) missing.social_links = DEFAULT_CONTACT.social_links;
if (Object.keys(missing).length) {
  await api(`/cms/sites/${siteId}/config`, { method: "PUT", body: JSON.stringify(missing) });
  console.log(`Datos de contacto: ${Object.keys(missing).join(", ")}`);
}

// ---------- candado «solo contenido» y dirección pública (vista previa del editor + aviso al publicar)
const current = await api<Site>(`/cms/sites/${siteId}`);
const patch: Record<string, unknown> = {};
if (current.editMode !== "CONTENT_ONLY") patch.edit_mode = "CONTENT_ONLY";
if (siteUrl && current.publicUrl !== siteUrl) patch.public_url = siteUrl;
if (Object.keys(patch).length) {
  await api(`/cms/sites/${siteId}`, { method: "PATCH", body: JSON.stringify(patch) });
  console.log(`Sitio: ${Object.keys(patch).join(", ")} actualizado`);
}

console.log(`Listo. Sitio ${siteId} en modo «solo contenido»${siteUrl ? `, dirección ${siteUrl}` : " (sin SITE_URL: el editor no mostrará la vista del sitio)"}.`);
