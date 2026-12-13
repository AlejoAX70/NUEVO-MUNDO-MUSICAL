"use client";

import Link from "next/link";
import { Lock, MapPin, Truck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { InstrumentArt } from "@/components/art/InstrumentArt";
import { FreeShippingBar, WorkshopLines } from "@/components/cart/CartDrawer";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { formatCOP } from "@/lib/format";
import { site } from "@/lib/site";

type Delivery = "envio" | "sede";

export function CheckoutView() {
  const { lines, subtotal, workshop, workshopTotal } = useCart();
  const hasProducts = lines.length > 0;
  const [delivery, setDelivery] = useState<Delivery>("envio");
  const [notice, setNotice] = useState(false);

  const shipping = !hasProducts || delivery === "sede" || subtotal >= site.shipping.freeFrom ? 0 : site.shipping.flat;
  const total = subtotal + shipping + workshopTotal;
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

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    // Aquí va la creación del intento de pago (POST /storefront/payments/intent) y la redirección a Wompi.
    setNotice(true);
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
                <input required autoComplete="name" className={input} />
              </label>
              <label className="block text-sm font-medium">
                Correo
                <input required type="email" autoComplete="email" className={input} />
              </label>
              <label className="block text-sm font-medium">
                Celular
                <input required type="tel" autoComplete="tel" inputMode="tel" className={input} />
              </label>
              <label className="block text-sm font-medium sm:col-span-2">
                Cédula o NIT
                <input required inputMode="numeric" className={input} />
              </label>
            </div>
          </fieldset>

          {hasProducts && (
          <fieldset>
            <legend className="text-xl font-semibold font-serif">2. ¿Cómo recibes los productos?</legend>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { id: "envio" as const, Icon: Truck, title: "Envío a domicilio", text: `${site.shipping.days}. ${subtotal >= site.shipping.freeFrom ? "Gratis" : formatCOP(site.shipping.flat)}` },
                { id: "sede" as const, Icon: MapPin, title: "Recoger en la sede", text: `${site.store.address}. Sin costo` },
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
                  <input required autoComplete="street-address" className={input} />
                </label>
                <label className="block text-sm font-medium">
                  Ciudad
                  <input required autoComplete="address-level2" className={input} />
                </label>
                <label className="block text-sm font-medium">
                  Departamento
                  <input required autoComplete="address-level1" className={input} />
                </label>
              </div>
            )}
          </fieldset>
          )}
          {workshop && (
            <div className="rounded-3xl border border-ink/10 p-5">
              <p className="text-xl font-semibold font-serif">{hasProducts ? "3." : "2."} Tu orden de taller</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Hoy pagas el precio mínimo del servicio y los envíos. Si el instrumento necesita algo más, te llega una cotización a la orden y tú decides si la aceptas. Al pagar recibes el código para seguirla.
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
                      {l.variant.name} · {l.qty} {l.qty === 1 ? "unidad" : "unidades"}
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
                  <dd className="tabular-nums">{formatCOP(workshopTotal)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-2">
                <dt className="font-semibold">Total</dt>
                <dd className="font-serif text-3xl font-semibold tabular-nums">{formatCOP(total)}</dd>
              </div>
            </dl>
            <Button type="submit" className="mt-6 w-full">
              <Lock className="size-4" /> Pagar con Wompi
            </Button>
            {notice && (
              <p role="status" className="mt-4 rounded-2xl bg-bone p-4 text-sm leading-relaxed text-ink-soft">
                Esta es una versión de muestra: el pago con Wompi se activa cuando la tienda quede conectada. No se hizo ningún cobro.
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
