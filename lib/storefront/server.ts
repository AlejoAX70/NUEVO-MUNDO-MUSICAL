
/**
 * Conexión con el backend (Storefront API). Las dos variables son solo de servidor:
 * la llave nunca llega al navegador. Sin ellas la tienda muestra el catálogo de ejemplo.
 */
const API_URL = process.env.STOREFRONT_API_URL?.replace(/\/$/, "");
const API_KEY = process.env.TENANT_API_KEY;

export const storefrontConnected = !!API_URL && !!API_KEY;

/** Etiqueta de caché de todo lo que viene del panel; `POST /api/revalidate` la borra. */
export const STOREFRONT_TAG = "panel-content";

export class StorefrontError extends Error {
  constructor(
    public status: number,
    public body: unknown,
    path: string
  ) {
    super(`Storefront ${status} en ${path}`);
  }
}

export async function storefrontFetch<T>(path: string, init: RequestInit & { revalidate?: number | false } = {}): Promise<T> {
  if (!storefrontConnected) throw new Error("La tienda no está conectada al backend (faltan STOREFRONT_API_URL y TENANT_API_KEY)");
  const { revalidate = 60, headers, ...rest } = init;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: { "content-type": "application/json", ...headers, "X-Tenant-Key": API_KEY! },
    ...(rest.method && rest.method !== "GET" ? { cache: "no-store" as const } : revalidate === false ? { cache: "no-store" as const } : { next: { revalidate, tags: [STOREFRONT_TAG] } }),
  });
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  if (!res.ok) throw new StorefrontError(res.status, body, path);
  return body as T;
}

/** Para el proxy BFF: reenvía tal cual y devuelve la respuesta del backend. */
export async function storefrontForward(path: string, init: RequestInit) {
  return fetch(`${API_URL}${path}`, { ...init, headers: { ...init.headers, "X-Tenant-Key": API_KEY! }, cache: "no-store" });
}
