"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, Trash2, Wrench, X } from "lucide-react";
import { useEffect } from "react";
import { InstrumentArt } from "@/components/art/InstrumentArt";
import { Button } from "@/components/ui/Button";
import { formatCOP } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { site } from "@/lib/site";
import { useCart, type WorkshopLine } from "./CartProvider";

/** Barra de envío gratis: cuánto falta, o que ya se logró */
export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const { freeFrom } = site.shipping;
  const missing = Math.max(0, freeFrom - subtotal);
  const pct = Math.min(100, (subtotal / freeFrom) * 100);
  return (
    <div>
      <p className="text-sm text-ink-soft">
        {missing > 0 ? (
          <>
            Te faltan <strong className="font-semibold text-ink">{formatCOP(missing)}</strong> para el envío gratis.
          </>
        ) : (
          <strong className="font-semibold text-ok">Tu pedido tiene envío gratis.</strong>
        )}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand">
        <motion.div
          className={`h-full rounded-full ${missing > 0 ? "bg-brass" : "bg-ok"}`}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: EASE }}
        />
      </div>
    </div>
  );
}

/** Desglose de una orden de taller: servicio y envíos por separado */
export function WorkshopLines({ lines }: { lines: WorkshopLine[] }) {
  return (
    <ul className="mt-3 space-y-2 rounded-2xl bg-cream p-3.5 text-sm">
      {lines.map((l) => (
        <li key={l.title} className="flex items-start justify-between gap-3">
          <span className="min-w-0">
            <span className="block font-medium">{l.title}</span>
            <span className="block text-xs text-warmgray">{l.detail}</span>
          </span>
          <span className="shrink-0 font-semibold tabular-nums">{l.quoted ? "Se cotiza" : l.amount === 0 ? "Sin costo" : formatCOP(l.amount)}</span>
        </li>
      ))}
    </ul>
  );
}

export function CartDrawer() {
  const { open, setOpen, lines, subtotal, setQty, remove, workshop, setWorkshop, total } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-night/55 backdrop-blur-sm"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Carrito"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.45, ease: EASE }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-bone shadow-lift"
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <h2 className="text-2xl font-semibold">Tu carrito</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar carrito" className="flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-cream">
                <X className="size-5" />
              </button>
            </div>

            {lines.length === 0 && !workshop ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
                <InstrumentArt art="estuche" className="size-32 text-ink/30" accent="transparent" />
                <p className="text-ink-soft">Todavía no hay nada aquí. El estuche está vacío.</p>
                <Button href="/catalogo" onClick={() => setOpen(false)}>
                  Ver instrumentos
                </Button>
              </div>
            ) : (
              <>
                {lines.length > 0 && (
                  <div className="border-b border-ink/10 px-6 py-4">
                    <FreeShippingBar subtotal={subtotal} />
                  </div>
                )}
                <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <motion.li
                        key={`${l.slug}::${l.variantId}::${l.mic ?? ""}`}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        transition={{ duration: 0.3, ease: EASE }}
                        className="flex gap-4 py-5"
                      >
                        <Link href={`/producto/${l.slug}`} onClick={() => setOpen(false)} className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-cream">
                          <InstrumentArt art={l.product.art} accent={l.variant.hex} className="size-16" />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link href={`/producto/${l.slug}`} onClick={() => setOpen(false)} className="block text-sm font-semibold leading-snug text-ink hover:text-brass-deep">
                            {l.product.name}
                          </Link>
                          {l.product.variants.length > 1 && <p className="mt-0.5 text-xs text-warmgray">{l.variant.name}</p>}
                          {l.preamp && <p className="mt-0.5 text-xs text-brass-deep">Con pre-amplificación: {l.preamp.name} (+{formatCOP(l.preamp.price)})</p>}
                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-ink/15">
                              <button type="button" aria-label="Quitar una unidad" onClick={() => setQty(l.slug, l.variantId, l.qty - 1, l.mic)} disabled={l.qty <= 1} className="flex size-9 cursor-pointer items-center justify-center disabled:opacity-30">
                                <Minus className="size-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm font-medium tabular-nums">{l.qty}</span>
                              <button type="button" aria-label="Agregar una unidad" onClick={() => setQty(l.slug, l.variantId, l.qty + 1, l.mic)} disabled={l.qty >= Math.min(10, l.variant.stock)} className="flex size-9 cursor-pointer items-center justify-center disabled:opacity-30">
                                <Plus className="size-3.5" />
                              </button>
                            </div>
                            <span className="text-sm font-semibold tabular-nums">{formatCOP(l.total)}</span>
                          </div>
                        </div>
                        <button type="button" onClick={() => remove(l.slug, l.variantId, l.mic)} aria-label={`Quitar ${l.product.name}`} className="flex size-9 shrink-0 cursor-pointer items-center justify-center self-start rounded-full text-warmgray hover:bg-cream hover:text-ink">
                          <Trash2 className="size-4" />
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                  {workshop && (
                    <li className="py-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="flex items-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-brass-deep">
                            <Wrench className="size-3.5" /> Orden de taller
                          </p>
                          <p className="mt-1 text-sm font-semibold">{workshop.instrument}</p>
                        </div>
                        <button type="button" onClick={() => setWorkshop(null)} aria-label="Quitar la orden de taller" className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-warmgray hover:bg-cream hover:text-ink">
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      <WorkshopLines lines={workshop.lines} />
                    </li>
                  )}
                </ul>
                <div className="space-y-4 border-t border-ink/10 px-6 py-5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-ink-soft">Subtotal</span>
                    <span className="font-serif text-2xl font-semibold tabular-nums">{formatCOP(total)}</span>
                  </div>
                  <p className="text-xs text-warmgray">
                    {lines.length > 0 ? "IVA incluido. El envío de los productos se calcula al pagar; recoger en la sede no tiene costo." : "IVA incluido."}
                  </p>
                  <Button href="/checkout" onClick={() => setOpen(false)} className="w-full">
                    Ir a pagar
                  </Button>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
