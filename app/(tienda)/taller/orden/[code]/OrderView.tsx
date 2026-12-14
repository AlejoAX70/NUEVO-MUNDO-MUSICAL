"use client";

import { motion } from "framer-motion";
import { Check, Clock, Lock, Truck, Wrench, X } from "lucide-react";
import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { formatCOP } from "@/lib/format";
import { EASE, viewportOnce } from "@/lib/motion";
import type { Charge, WorkshopOrder } from "@/lib/workshop-orders";

const STATUS: Record<Charge["status"], { label: string; cls: string }> = {
  paid: { label: "Pagado", cls: "bg-ok/10 text-ok" },
  pending: { label: "Por decidir", cls: "bg-brass/20 text-brass-deep" },
  rejected: { label: "No aceptada", cls: "bg-ink/10 text-warmgray" },
};

/** Seguimiento de una orden de taller: historial, cotizaciones y cuenta hasta el precio final. */
export function OrderView({ order }: { order: WorkshopOrder }) {
  const [charges, setCharges] = useState(order.charges);
  const [notice, setNotice] = useState(false);

  const sum = (f: (c: Charge) => boolean) => charges.filter(f).reduce((n, c) => n + c.amount, 0);
  const services = sum((c) => c.kind === "service" && c.status === "paid");
  const shipping = sum((c) => c.kind === "shipping" && c.status === "paid");
  const pending = sum((c) => c.status === "pending");
  const pendingQuotes = charges.filter((c) => c.status === "pending");

  const decide = (id: string, status: Charge["status"]) => {
    setCharges((cs) => cs.map((c) => (c.id === id ? { ...c, status } : c)));
    if (status === "paid") setNotice(true);
  };

  return (
    <section className="bg-bone py-14 lg:py-20">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1fr_420px] lg:gap-16">
          <div className="space-y-12">
            {/* Cotizaciones por decidir */}
            {pendingQuotes.length > 0 && (
              <div className="rounded-3xl border-2 border-brass bg-cream p-6 sm:p-8">
                <span className="eyebrow">Necesitamos tu respuesta</span>
                <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">El técnico encontró algo más</h2>
                <ul className="mt-5 space-y-3">
                  {pendingQuotes.map((q) => (
                    <li key={q.id} className="rounded-2xl bg-bone p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-warmgray">
                            {q.detail} · {q.date}
                          </p>
                          <p className="mt-0.5 font-semibold">{q.concept}</p>
                        </div>
                        <p className="font-serif text-2xl font-semibold tabular-nums">{formatCOP(q.amount)}</p>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button type="button" onClick={() => decide(q.id, "paid")} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-bone transition-colors duration-300 hover:bg-brass-deep">
                          <Lock className="size-4" /> Aceptar y pagar con Wompi
                        </button>
                        <button type="button" onClick={() => decide(q.id, "rejected")} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-ink/20 px-5 text-sm font-semibold transition-colors duration-300 hover:border-ink">
                          <X className="size-4" /> No hacerlo
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {notice && (
              <p role="status" className="rounded-2xl bg-cream p-4 text-sm leading-relaxed text-ink-soft">
                Esta es una versión de muestra: el pago con Wompi se activa cuando la tienda quede conectada. No se hizo ningún cobro.
              </p>
            )}

            {/* Historial */}
            <div>
              <h2 className="text-2xl font-semibold sm:text-3xl">Historial de la orden</h2>
              <ol className="mt-7">
                {order.events.map((e, i) => (
                  <motion.li
                    key={e.title}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={viewportOnce}
                    transition={{ duration: 0.45, delay: i * 0.06, ease: EASE }}
                    className="relative flex gap-5 pb-8 last:pb-0"
                  >
                    {i < order.events.length - 1 && <span aria-hidden className={`absolute left-[15px] top-8 h-full w-px ${e.done ? "bg-brass" : "bg-ink/15"}`} />}
                    <span className={`relative flex size-8 shrink-0 items-center justify-center rounded-full ${e.done ? "bg-brass text-night" : "border border-ink/20 bg-bone text-warmgray"}`}>
                      {e.done ? <Check className="size-4" /> : <Clock className="size-3.5" />}
                    </span>
                    <div className={e.done ? "" : "opacity-55"}>
                      <p className="font-semibold leading-snug">{e.title}</p>
                      {e.text && <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{e.text}</p>}
                      {e.date && <p className="mt-1 text-xs text-warmgray">{e.date}</p>}
                    </div>
                  </motion.li>
                ))}
              </ol>
            </div>
          </div>

          {/* Cuenta */}
          <aside className="lg:sticky lg:top-32 lg:self-start">
            <div className="rounded-3xl bg-cream p-6">
              <h2 className="text-xl font-semibold">La cuenta</h2>
              <ul className="mt-4 divide-y divide-ink/10">
                {charges.map((c) => (
                  <li key={c.id} className={`flex items-start gap-3 py-3 ${c.status === "rejected" ? "opacity-50" : ""}`}>
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-bone text-brass-deep">{c.kind === "service" ? <Wrench className="size-3.5" /> : <Truck className="size-3.5" />}</span>
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block font-semibold leading-snug">{c.concept}</span>
                      <span className="block text-xs text-warmgray">
                        {c.detail} · {c.date}
                      </span>
                      <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[0.65rem] font-semibold ${STATUS[c.status].cls}`}>{STATUS[c.status].label}</span>
                    </span>
                    <span className={`text-sm font-semibold tabular-nums ${c.status === "rejected" ? "line-through" : ""}`}>{formatCOP(c.amount)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Servicios del taller</dt>
                  <dd className="tabular-nums">{formatCOP(services)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-soft">Envíos (ida y regreso)</dt>
                  <dd className="tabular-nums">{formatCOP(shipping)}</dd>
                </div>
                <div className="flex items-baseline justify-between pt-2">
                  <dt className="font-semibold">Pagado hasta hoy</dt>
                  <dd className="font-serif text-3xl font-semibold tabular-nums">{formatCOP(services + shipping)}</dd>
                </div>
                {pending > 0 && (
                  <div className="flex justify-between text-brass-deep">
                    <dt>Por decidir</dt>
                    <dd className="font-semibold tabular-nums">{formatCOP(pending)}</dd>
                  </div>
                )}
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-warmgray">
                {pending > 0 ? "El precio final queda definido cuando respondas las cotizaciones pendientes." : "No hay cotizaciones pendientes: este es el precio final de la orden."}
              </p>
            </div>
          </aside>
        </div>
      </Container>
    </section>
  );
}
