"use client";

import Link from "next/link";
import { Loader2, Lock, MapPin, MessageCircle, ReceiptText, Truck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { InstrumentArt } from "@/components/art/InstrumentArt";
import { FreeShippingBar, WorkshopLines } from "@/components/cart/CartDrawer";
import { useCart } from "@/components/cart/CartProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { formatCOP } from "@/lib/format";
import { site } from "@/lib/site";
import { useSiteContent } from "@/components/SiteContentProvider";

type Delivery = "envio" | "sede";

/** Pago pendiente: la página de resultado lo lee para saber qué referencia consultar */
export const PENDING_PAYMENT_KEY = "nmm_pending_payment";
const WOMPI_CHECKOUT_URL = "https://checkout.wompi.co/p/";

export function CheckoutView() {
  const { whatsappLink, contact } = useSiteContent();
  const { lines, subtotal, workshop, workshopTotal } = useCart();
  const { connected, paymentsEnabled, shippingFlat } = useCatalog();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Al volver de Wompi con «Atrás» la página se restaura tal como quedó: se libera el botón
  useEffect(() => {
    const onShow = () => setSending(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);
  const hasProducts = lines.length > 0;
  const [delivery, setDelivery] = useState<Delivery>("envio");
  const [notice, setNotice] = useState(false);
  // Factura electrónica: por defecto sale con los mismos datos del comprador y del envío
  const [otherBilling, setOtherBilling] = useState(false);

  const shipping = !hasProducts || delivery === "sede" || subtotal >= site.shipping.freeFrom ? 0 : shippingFlat;
  // Con la tienda conectada la orden de taller aún no se cobra en línea: se confirma aparte
  const workshopOnline = !(connected && paymentsEnabled);
  const total = subtotal + shipping + (workshopOnline ? workshopTotal : 0);
  const input = "mt-1.5 w-full rounded-2xl border border-ink/15 bg-bone px-4 py-3 text-base focus:border-brass-deep focus:outline-none";

  if (!hasProducts && !workshop) {
    return (
      <Container className="py-28 text-center">
        <h1 className="text-4xl font-semibold">Tu carrito está vacío</h1>
        <p className="mt-3 text-ink-soft">Agrega un instrumento para continuar con el pago.</p>
        <div className="mt-8">
          <Button href="/catalogo">Ver instrumentos</Button>
        </div>
      </Container>
    );
  }

  // Solo una orden de taller y la tienda conectada: todavía no hay cobro en línea para el taller
  if (!hasProducts && workshop && !workshopOnline) {
    return (
      <Container className="py-28 text-center">
        <h1 className="text-4xl font-semibold">Tu orden de taller</h1>
        <p className="mx-auto mt-4 max-w-xl leading-relaxed text-ink-soft">
          La orden de taller ({workshop.instrument}) todavía no se paga en línea. Déjanos tus datos y la confirmamos contigo; si el instrumento necesita algo más, te llega una cotización y tú decides.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/contacto">Confirmar por mensaje</Button>
          <Button href="/taller" variant="outline">
            Volver al taller
          </Button>
        </div>
      </Container>
    );
  }

  // Crédito con Addi: se tramita por WhatsApp con el resumen del pedido
  const addiMessage = [
    "Hola, quiero pagar este pedido a crédito con Addi:",
    ...lines.map((l) => `• ${l.product.name}${l.preamp ? ` con ${l.preamp.name.toLowerCase()}` : ""} × ${l.qty}`),
    workshop ? `• Orden de taller: ${workshop.instrument}` : "",
    `Total: ${formatCOP(total)}`,
  ]
    .filter(Boolean)
    .join("\n");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    // Sin backend (maqueta) o sin Wompi activo no se cobra. La orden de taller tampoco se cobra aún en línea.
    if (!connected || !paymentsEnabled || !hasProducts) {
      setNotice(true);
      return;
    }
    const f = new FormData(e.currentTarget);
    const v = (name: string) => String(f.get(name) ?? "").trim();
    setSending(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lines: lines.map((l) => ({ slug: l.slug, variantId: l.variantId, qty: l.qty, mic: l.mic })),
          delivery,
          customer: { fullName: v("fullName"), email: v("email"), phone: v("phone"), document: v("document"), address: v("address"), city: v("city"), state: v("state") },
          ...(otherBilling ? { billing: { name: v("billingName"), document: v("billingDocument"), email: v("billingEmail"), address: v("billingAddress"), city: v("billingCity"), phone: v("billingPhone") } } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message ?? "No pudimos iniciar el pago. Intenta de nuevo.");
        setSending(false);
        return;
      }
      localStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify({ reference: data.reference, at: Date.now() }));
      // Checkout web de Wompi: el comprador paga allá y vuelve a /checkout/resultado
      const url = new URL(WOMPI_CHECKOUT_URL);
      url.searchParams.set("public-key", data.publicKey);
      url.searchParams.set("currency", data.currency);
      url.searchParams.set("amount-in-cents", String(data.amountInCents));
      url.searchParams.set("reference", data.reference);
      url.searchParams.set("signature:integrity", data.signature);
      url.searchParams.set("redirect-url", `${window.location.origin}/checkout/resultado`);
      url.searchParams.set("customer-data:email", v("email"));
      url.searchParams.set("customer-data:full-name", v("fullName"));
      window.location.assign(url.toString());
    } catch {
      setError("No pudimos conectar. Revisa tu internet e intenta de nuevo.");
      setSending(false);
    }
  };

  return (
    <Container className="py-12 lg:py-16">
      <h1 className="text-4xl font-semibold sm:text-5xl">Finalizar compra</h1>
      <form onSubmit={onSubmit} className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px] lg:gap-16">
        <div className="space-y-10">
          <fieldset>
            <legend className="text-xl font-semibold font-serif">1. Tus datos</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium sm:col-span-2">
                Nombre completo
                <input required name="fullName" maxLength={120} autoComplete="name" className={input} />
              </label>
              <label className="block text-sm font-medium">
                Correo
                <input required name="email" type="email" maxLength={120} autoComplete="email" className={input} />
              </label>
              <label className="block text-sm font-medium">
                Celular
                <input required name="phone" type="tel" minLength={7} maxLength={20} autoComplete="tel" inputMode="tel" className={input} />
              </label>
              <label className="block text-sm font-medium sm:col-span-2">
                Cédula o NIT
                <input required name="document" maxLength={20} inputMode="numeric" className={input} />
              </label>
            </div>
          </fieldset>

          {hasProducts && (
          <fieldset>
            <legend className="text-xl font-semibold font-serif">2. ¿Cómo recibes los productos?</legend>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { id: "envio" as const, Icon: Truck, title: "Envío a domicilio", text: `${site.shipping.days}. ${subtotal >= site.shipping.freeFrom ? "Gratis" : formatCOP(shippingFlat)}` },
                { id: "sede" as const, Icon: MapPin, title: "Recoger en la sede", text: `${contact.address}. Sin costo` },
              ].map(({ id, Icon, title, text }) => (
                <label key={id} className={`flex cursor-pointer gap-4 rounded-3xl border p-5 transition-colors ${delivery === id ? "border-ink bg-cream" : "border-ink/15 hover:border-ink/40"}`}>
                  <input type="radio" name="entrega" checked={delivery === id} onChange={() => setDelivery(id)} className="sr-only" />
                  <Icon className="mt-0.5 size-5 shrink-0 text-brass-deep" />
                  <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="mt-0.5 block text-sm text-ink-soft">{text}</span>
                  </span>
                </label>
              ))}
            </div>
            {delivery === "envio" && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium sm:col-span-2">
                  Dirección
                  <input required name="address" maxLength={160} autoComplete="street-address" className={input} />
                </label>
                <label className="block text-sm font-medium">
                  Ciudad
                  <input required name="city" maxLength={60} autoComplete="address-level2" className={input} />
                </label>
                <label className="block text-sm font-medium">
                  Departamento
                  <input required name="state" maxLength={60} autoComplete="address-level1" className={input} />
                </label>
              </div>
            )}
          </fieldset>
          )}
          <fieldset>
            <legend className="text-xl font-semibold font-serif">{hasProducts ? "3." : "2."} Factura electrónica</legend>
            <div className="mt-4 rounded-3xl border border-ink/10 p-5">
              <p className="flex gap-3 text-sm leading-relaxed text-ink-soft">
                <ReceiptText className="mt-0.5 size-5 shrink-0 text-brass-deep" />
                <span>
                  Expedimos factura electrónica por esta compra.{" "}
                  {otherBilling ? "Saldrá con los datos que escribas aquí." : `Saldrá con los mismos datos de arriba${hasProducts && delivery === "envio" ? ", los del envío" : ""}.`}
                </span>
              </p>
              {otherBilling && (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium sm:col-span-2">
                    Nombre o razón social
                    <input required name="billingName" maxLength={80} autoComplete="organization" className={input} />
                  </label>
                  <label className="block text-sm font-medium">
                    NIT o cédula
                    <input required name="billingDocument" maxLength={20} inputMode="numeric" className={input} />
                  </label>
                  <label className="block text-sm font-medium">
                    Correo para la factura
                    <input required name="billingEmail" type="email" maxLength={80} className={input} />
                  </label>
                  <label className="block text-sm font-medium sm:col-span-2">
                    Dirección de facturación
                    <input required name="billingAddress" maxLength={80} className={input} />
                  </label>
                  <label className="block text-sm font-medium">
                    Ciudad
                    <input required name="billingCity" maxLength={40} className={input} />
                  </label>
                  <label className="block text-sm font-medium">
                    Teléfono
                    <input name="billingPhone" type="tel" maxLength={20} inputMode="tel" className={input} />
                  </label>
                </div>
              )}
              <button type="button" onClick={() => setOtherBilling((v) => !v)} aria-expanded={otherBilling} className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-full border border-ink/25 px-5 text-sm font-semibold transition-colors hover:border-brass-deep hover:text-brass-deep">
                {otherBilling ? "Usar los mismos datos de arriba" : "Facturar con otros datos"}
              </button>
            </div>
          </fieldset>

          {workshop && (
            <div className="rounded-3xl border border-ink/10 p-5">
              <p className="text-xl font-semibold font-serif">{hasProducts ? "4." : "3."} Tu orden de taller</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {workshopOnline
                  ? "Hoy pagas el precio mínimo del servicio y los envíos. Si el instrumento necesita algo más, te llega una cotización a la orden y tú decides si la aceptas. Al pagar recibes el código para seguirla."
                  : "La orden de taller todavía no se paga en línea: no entra en este pago. La confirmamos contigo y, si el instrumento necesita algo más, te llega una cotización y tú decides si la aceptas."}
              </p>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-3xl bg-cream p-6">
            <h2 className="text-xl font-semibold">Tu pedido</h2>
            <ul className="mt-4 divide-y divide-ink/10">
              {lines.map((l) => (
                <li key={`${l.slug}::${l.variantId}::${l.mic ?? ""}`} className="flex items-center gap-3 py-3">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-bone">
                    <InstrumentArt art={l.product.art} accent={l.variant.hex} className="size-11" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block font-semibold leading-snug">{l.product.name}</span>
                    <span className="text-xs text-warmgray">
                      {l.product.variants.length > 1 ? `${l.variant.name} · ` : ""}{l.qty} {l.qty === 1 ? "unidad" : "unidades"}
                    </span>
                    {l.preamp && <span className="block text-xs text-brass-deep">Con pre-amplificación: {l.preamp.name}</span>}
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{formatCOP(l.total)}</span>
                </li>
              ))}
            </ul>
            {workshop && (
              <div className="border-t border-ink/10 pt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass-deep">Orden de taller · {workshop.instrument}</p>
                <WorkshopLines lines={workshop.lines} />
              </div>
            )}
            {hasProducts && delivery === "envio" && (
              <div className="mt-4">
                <FreeShippingBar subtotal={subtotal} />
              </div>
            )}
            <dl className="mt-5 space-y-2 border-t border-ink/10 pt-5 text-sm">
              {hasProducts && (
                <>
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Productos</dt>
                    <dd className="tabular-nums">{formatCOP(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">{delivery === "sede" ? "Recogida en la sede" : "Envío de productos"}</dt>
                    <dd className="tabular-nums">{shipping === 0 ? "Gratis" : formatCOP(shipping)}</dd>
                  </div>
                </>
              )}
              {workshop && (
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Orden de taller</dt>
                  <dd className="tabular-nums">{workshopOnline ? formatCOP(workshopTotal) : "Se confirma aparte"}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-2">
                <dt className="font-semibold">Total</dt>
                <dd className="font-serif text-3xl font-semibold tabular-nums">{formatCOP(total)}</dd>
              </div>
            </dl>
            <Button type="submit" disabled={sending} className="mt-6 w-full">
              {sending ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />} {sending ? "Abriendo Wompi…" : "Pagar con Wompi"}
            </Button>
            {error && (
              <p role="alert" className="mt-4 rounded-2xl border border-[#b3402e]/30 bg-bone p-4 text-sm leading-relaxed text-[#8f2f20]">
                {error}
              </p>
            )}
            <a
              href={whatsappLink(addiMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-ink/25 px-6 text-sm font-semibold transition-colors hover:border-brass-deep hover:text-brass-deep"
            >
              <MessageCircle className="size-4" /> Pagar a crédito con Addi
            </a>
            <p className="mt-2 text-center text-xs text-warmgray">El crédito con Addi se tramita por WhatsApp.</p>
            {notice && (
              <p role="status" className="mt-4 rounded-2xl bg-bone p-4 text-sm leading-relaxed text-ink-soft">
                {connected && paymentsEnabled
                  ? "La orden de taller todavía no se paga en línea. Escríbenos y la confirmamos contigo. No se hizo ningún cobro."
                  : "El pago en línea con Wompi aún no está activo en la tienda. No se hizo ningún cobro."}
              </p>
            )}
            <p className="mt-4 text-center text-xs text-warmgray">
              Al pagar aceptas las{" "}
              <Link href="/ayuda" className="underline underline-offset-2">
                condiciones de envío, garantía y cambios
              </Link>
              .
            </p>
          </div>
        </aside>
      </form>
    </Container>
  );
}
