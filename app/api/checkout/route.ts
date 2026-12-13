import { NextResponse } from "next/server";
import { site } from "@/lib/site";
import { loadCatalog } from "@/lib/storefront/catalog";
import { StorefrontError, storefrontConnected, storefrontFetch } from "@/lib/storefront/server";

/**
 * Crea el intento de pago. El navegador solo manda QUÉ lleva (producto, variante, cantidad,
 * micrófono) y cómo lo recibe; los precios, el envío y el total los decide el servidor con
 * los datos del backend, que además vuelve a validar precios y existencias.
 */
interface Body {
  lines: { slug: string; variantId: string; qty: number; mic?: string }[];
  delivery: "envio" | "sede";
  customer: { fullName: string; email: string; phone: string; document: string; address?: string; city?: string; state?: string };
  billing?: { name: string; document: string; email: string; address: string; city: string; phone?: string };
}

interface IntentResponse {
  reference: string;
  amountInCents: number;
  currency: string;
  publicKey: string;
  signature: string;
  redirectUrl: string;
}

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const fail = (status: number, message: string, code?: string) => NextResponse.json({ message, code }, { status });

export async function POST(request: Request) {
  if (!storefrontConnected) return fail(503, "El pago en línea aún no está activo.", "NOT_CONNECTED");

  if (Number(request.headers.get("content-length") ?? 0) > 32_000) return fail(413, "El pedido es demasiado grande.");
  const text = await request.text().catch(() => "");
  if (Buffer.byteLength(text) > 32_000) return fail(413, "El pedido es demasiado grande.");
  let body: Body | null = null;
  try {
    body = JSON.parse(text) as Body;
  } catch {
    body = null;
  }
  if (!body || typeof body !== "object" || !Array.isArray(body.lines) || body.lines.length === 0) return fail(400, "Tu carrito está vacío.");
  if (body.lines.length > 40) return fail(400, "Son demasiados productos para un solo pedido. Escríbenos y lo armamos contigo.");
  if (body.lines.some((l) => !l || typeof l !== "object" || typeof l.slug !== "string" || typeof l.variantId !== "string")) return fail(400, "No pudimos leer tu carrito. Recarga la página e intenta de nuevo.");
  const delivery = body.delivery === "sede" ? "sede" : "envio";

  const c = body.customer && typeof body.customer === "object" ? body.customer : ({} as Body["customer"]);
  const customer = {
    fullName: clean(c.fullName, 255),
    email: clean(c.email, 255),
    phone: clean(c.phone, 30),
    document: clean(c.document, 30),
    address: clean(c.address, 160),
    city: clean(c.city, 60),
    state: clean(c.state, 60),
  };
  if (!customer.fullName || !/^\S+@\S+\.\S+$/.test(customer.email) || !/^\+?[0-9()\s-]{7,20}$/.test(customer.phone) || !customer.document) return fail(400, "Revisa tus datos: nombre, correo, celular y documento son obligatorios.");
  if (delivery === "envio" && (!customer.address || !customer.city)) return fail(400, "Escribe la dirección y la ciudad del envío.");

  const catalog = await loadCatalog();
  if (!catalog.paymentsEnabled) return fail(503, "El pago en línea aún no está activo.", "PAYMENTS_DISABLED");

  // Una línea por producto+variante (el mismo instrumento con y sin micrófono se suma)
  const items = new Map<string, { productId: string; variantId: string; quantity: number }>();
  const push = (productId: string, variantId: string, quantity: number) => {
    const key = `${productId}:${variantId}`;
    const prev = items.get(key);
    items.set(key, { productId, variantId, quantity: (prev?.quantity ?? 0) + quantity });
  };

  let subtotal = 0;
  for (const l of body.lines) {
    const qty = Number.isInteger(l.qty) ? l.qty : 0;
    if (qty < 1 || qty > 10) return fail(400, "Puedes llevar entre 1 y 10 unidades de cada producto.");
    const product = catalog.products.find((p) => p.slug === l.slug);
    const variant = product?.variants.find((v) => v.id === l.variantId);
    if (!product?.id || !variant || qty < 1) return fail(409, "Un producto de tu carrito ya no está disponible. Revísalo e intenta de nuevo.", "CART_OUTDATED");
    push(product.id, variant.id, qty);
    subtotal += (variant.price ?? product.price) * qty;
    if (l.mic) {
      const mic = catalog.mics.find((m) => m.id === l.mic);
      if (!mic?.productId || !mic.variantId) return fail(409, "El micrófono que elegiste ya no está disponible. Revisa tu carrito.", "CART_OUTDATED");
      push(mic.productId, mic.variantId, qty);
      subtotal += mic.price * qty;
    }
  }

  const shippingDue = delivery === "envio" && subtotal < site.shipping.freeFrom;
  if (shippingDue) {
    if (!catalog.shipping.productId || !catalog.shipping.variantId) return fail(503, "No pudimos calcular el envío. Escríbenos y lo resolvemos.", "SHIPPING_NOT_CONFIGURED");
    push(catalog.shipping.productId, catalog.shipping.variantId, 1);
  }
  if ([...items.values()].some((i) => i.quantity > 10)) return fail(400, "Puedes llevar hasta 10 unidades de cada producto por pedido. Para más, escríbenos.");

  // El backend guarda una sola dirección: ahí van la entrega, el documento y los datos de la factura
  const b = body.billing && typeof body.billing === "object" ? body.billing : undefined;
  const address = [
    delivery === "envio" ? [customer.address, customer.city, customer.state].filter(Boolean).join(", ") : "Recoge en la sede",
    `Doc: ${customer.document}`,
    b ? `Facturar a: ${[clean(b.name, 80), clean(b.document, 30), clean(b.email, 80), clean(b.address, 80), clean(b.city, 40), clean(b.phone, 20)].filter(Boolean).join(", ")}` : "",
  ]
    .filter(Boolean)
    .join(" | ")
    .slice(0, 500);

  try {
    // La IP del comprador: el backend limita los intentos por IP
    const forwarded = request.headers.get("x-forwarded-for");
    const intent = await storefrontFetch<IntentResponse>("/payments/intent", {
      method: "POST",
      ...(forwarded ? { headers: { "x-forwarded-for": forwarded } } : {}),
      body: JSON.stringify({ items: [...items.values()], customer: { fullName: customer.fullName, email: customer.email, phone: customer.phone, address } }),
    });
    return NextResponse.json({
      reference: intent.reference,
      amountInCents: intent.amountInCents,
      currency: intent.currency,
      publicKey: intent.publicKey,
      signature: intent.signature,
      shipping: shippingDue ? catalog.shipping.price : 0,
    });
  } catch (e) {
    if (e instanceof StorefrontError) {
      const data = (e.body ?? {}) as { message?: string | string[]; code?: string; lines?: string[] };
      if (e.status === 422 || e.status === 409) return fail(409, "Algo de tu carrito cambió de precio o se agotó. Revísalo e intenta de nuevo.", data.code ?? "CART_OUTDATED");
      if (e.status === 429) return fail(429, "Muchos intentos seguidos. Espera un minuto e intenta de nuevo.");
      if (e.status === 400) return fail(400, "Revisa tus datos e intenta de nuevo.");
    }
    return fail(502, "No pudimos iniciar el pago. Intenta de nuevo en un momento.");
  }
}
