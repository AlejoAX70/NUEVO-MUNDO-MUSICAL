import { NextResponse, type NextRequest } from "next/server";
import { storefrontConnected, storefrontForward } from "@/lib/storefront/server";

/**
 * Proxy BFF: el navegador habla con esta ruta y aquí se pone la llave del negocio.
 * Solo pasa lo que la tienda usa desde el navegador. El pago no va por aquí: lo arma
 * `app/api/checkout/route.ts`, que decide en el servidor qué se cobra.
 */
const ALLOWED: { method: "GET" | "POST"; pattern: RegExp }[] = [
  { method: "GET", pattern: /^payments\/status$/ },
  { method: "POST", pattern: /^contact$/ },
  { method: "POST", pattern: /^banners\/[0-9a-f-]{36}\/event$/ },
  { method: "GET", pattern: /^services(\/[0-9a-f-]{36})?$/ },
  { method: "GET", pattern: /^availability$/ },
  { method: "POST", pattern: /^bookings$/ },
  { method: "GET", pattern: /^bookings\/[A-Za-z0-9_-]{8,}$/ },
  { method: "POST", pattern: /^bookings\/[A-Za-z0-9_-]{8,}\/cancel$/ },
];

async function handle(request: NextRequest, method: "GET" | "POST", segments: string[]) {
  if (!storefrontConnected) return NextResponse.json({ code: "NOT_CONNECTED", message: "La tienda aún no está conectada." }, { status: 503 });
  const path = segments.join("/");
  if (!ALLOWED.some((a) => a.method === method && a.pattern.test(path))) return NextResponse.json({ message: "No encontrado" }, { status: 404 });

  if (path === "payments/status" && !request.nextUrl.searchParams.get("reference")) return NextResponse.json({ message: "No encontrado" }, { status: 404 });

  const forwarded = request.headers.get("x-forwarded-for");
  const res = await storefrontForward(`/${path}${request.nextUrl.search}`, {
    method,
    headers: { "content-type": "application/json", ...(forwarded ? { "x-forwarded-for": forwarded } : {}) },
    ...(method === "POST" ? { body: await request.text() } : {}),
  }).catch(() => null);
  if (!res) return NextResponse.json({ code: "UPSTREAM_DOWN", message: "No pudimos conectar con la tienda. Intenta de nuevo." }, { status: 502 });
  // 204 (p. ej. el conteo de un banner) no admite cuerpo: con cuerpo, la respuesta falla con 500
  if (res.status === 204 || res.status === 304) return new NextResponse(null, { status: res.status, headers: { "cache-control": "no-store" } });
  return new NextResponse(await res.text(), { status: res.status, headers: { "content-type": res.headers.get("content-type") ?? "application/json", "cache-control": "no-store" } });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handle(request, "GET", (await params).path);
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return handle(request, "POST", (await params).path);
}
