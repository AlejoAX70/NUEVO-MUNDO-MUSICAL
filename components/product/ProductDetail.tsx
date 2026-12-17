"use client";

import Link from "next/link";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Check, ChevronRight, CreditCard, MapPin, MessageCircle, Minus, Plus, ReceiptText, ShieldCheck, Truck } from "lucide-react";
import { useRef, useState } from "react";
import { InstrumentArt, SoundRings } from "@/components/art/InstrumentArt";
import { useCart } from "@/components/cart/CartProvider";
import { MicPhoto } from "@/components/sections/PreampBanner";
import { ProductGallery } from "@/components/product/ProductGallery";
import { PlayerDock } from "@/components/stage/PlayerDock";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Equalizer } from "@/components/ui/Equalizer";
import { Reveal } from "@/components/ui/Reveal";
import { firstAvailable, type Product } from "@/lib/catalog";
import { useCatalog } from "@/components/CatalogProvider";
import { discountPercent, formatCOP } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { site } from "@/lib/site";
import { useSiteContent } from "@/components/SiteContentProvider";
import { useSound } from "@/lib/sound";
import { canPreamp } from "@/lib/workshop";

export function ProductDetail({ product }: { product: Product }) {
  const { whatsappLink } = useSiteContent();
  const { add, open } = useCart();
  const { getFamily, getProduct, mics: preampMics, getMic } = useCatalog();
  const { pluck } = useSound();
  const reduce = useReducedMotion();
  const [variantId, setVariantId] = useState(firstAvailable(product).id);
  const [qty, setQty] = useState(1);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const family = getFamily(product.family);
  const off = discountPercent(product.price, product.compareAt);
  const soldOut = variant.stock <= 0;

  const complements = product.complements.map(getProduct).filter((p): p is Product => !!p);
  const [picked, setPicked] = useState<string[]>(complements.map((c) => c.slug));
  const pickedTotal = complements.filter((c) => picked.includes(c.slug)).reduce((n, c) => n + c.price, 0);

  // La barra inferior aparece cuando el botón de compra sale de la pantalla
  const buyRef = useRef<HTMLDivElement>(null);
  const buyInView = useInView(buyRef, { margin: "-80px 0px 0px 0px" });

  // Inclinación de la imagen con el cursor
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 120, damping: 16 });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 120, damping: 16 });

  // Pre-amplificación: micrófono opcional que el taller instala antes de entregar
  const preampOffered = canPreamp(product) && preampMics.length > 0;
  const [micId, setMicId] = useState<string | undefined>(undefined);
  const mic = preampOffered ? getMic(micId) : undefined;
  const isGuitar = /guitarra/i.test(product.name);
  const preampFrom = Math.min(...preampMics.map((m) => m.price));

  const addMain = () => add(product.slug, variant.id, qty, mic?.id);

  return (
    <>
      <section className="bg-bone pb-16 pt-8 lg:pb-24">
        <Container>
          <nav aria-label="Migas de pan" className="flex flex-wrap items-center gap-1.5 text-xs text-warmgray">
            <Link href="/" className="hover:text-ink">Inicio</Link>
            <ChevronRight className="size-3" />
            <Link href="/catalogo" className="hover:text-ink">Instrumentos</Link>
            {family && (
              <>
                <ChevronRight className="size-3" />
                <Link href={`/catalogo?familia=${family.id}`} className="hover:text-ink">{family.label}</Link>
              </>
            )}
          </nav>

          <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
            {/* Imagen */}
            <div className="lg:sticky lg:top-32 lg:self-start">
              <div
                style={{ perspective: 1200 }}
                onPointerMove={(e) => {
                  if (reduce || e.pointerType === "touch") return;
                  const r = e.currentTarget.getBoundingClientRect();
                  mx.set((e.clientX - r.left) / r.width - 0.5);
                  my.set((e.clientY - r.top) / r.height - 0.5);
                }}
                onPointerLeave={() => {
                  mx.set(0);
                  my.set(0);
                }}
                className="relative flex aspect-square items-center justify-center overflow-hidden rounded-[2rem] bg-cream"
              >
                <SoundRings className="absolute inset-0 m-auto size-[125%] animate-vinyl text-ink/[0.08] [animation-duration:70s]" />
                <motion.div style={{ rotateX, rotateY }} className="relative">
                  <motion.div
                    key={variant.id}
                    initial={{ opacity: 0, scale: 0.88, rotate: -8 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ duration: 0.55, ease: EASE }}
                  >
                    <motion.div animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}>
                      <InstrumentArt art={product.art} accent={variant.hex} className="size-[min(70vw,440px)] text-ink drop-shadow-[0_26px_22px_rgba(23,19,15,0.22)]" />
                    </motion.div>
                  </motion.div>
                </motion.div>
                <ProductGallery photos={product.photos ?? (product.photo ? [product.photo] : undefined)} alt={product.name} />
                <div className="absolute left-5 top-5 flex flex-col items-start gap-2">
                  {off > 0 && <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-bone">−{off}%</span>}
                  {product.isNew && <span className="rounded-full bg-bone px-3 py-1 text-xs font-semibold text-ink">Nuevo</span>}
                </div>
                {product.hasDemo && (
                  <span className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full bg-bone px-3.5 py-2 text-xs font-medium text-ink shadow-soft">
                    <Equalizer className="h-3 text-brass-deep" /> Demo de sonido grabada en el taller, muy pronto
                  </span>
                )}
              </div>
            </div>

            {/* Compra */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass-deep">
                {[product.brand, product.type].filter(Boolean).join(" · ")}
              </p>
              <h1 className="mt-2 text-3xl leading-[1.08] font-semibold sm:text-4xl lg:text-[2.75rem]">{product.name}</h1>
              {product.ref && <p className="mt-2 text-xs text-warmgray">Referencia {product.ref}</p>}
              {product.blurb && <p className="mt-4 text-lg leading-relaxed text-ink-soft">{product.blurb}</p>}

              <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-1">
                <span className="font-serif text-4xl font-semibold tabular-nums">{formatCOP(variant.price ?? product.price)}</span>
                {product.compareAt && (
                  <>
                    <span className="pb-1 text-base text-warmgray line-through">{formatCOP(product.compareAt)}</span>
                    <span className="mb-1 rounded-full bg-ok/10 px-3 py-1 text-xs font-semibold text-ok">Ahorras {formatCOP(product.compareAt - product.price)}</span>
                  </>
                )}
              </div>
              <p className="mt-1 text-xs text-warmgray">IVA incluido · Expedimos factura electrónica</p>

              {/* Tamaños (el color no se elige) */}
              {product.variants.length > 1 && (
                <fieldset className="mt-8">
                  <legend className="text-sm font-semibold">
                    Tamaño: <span className="font-normal text-ink-soft">{variant.name}</span>
                  </legend>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {product.variants.map((v, i) => {
                      const selected = v.id === variant.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setVariantId(v.id);
                            setQty(1);
                            pluck(i * 3);
                          }}
                          className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors ${selected ? "border-ink bg-ink text-bone" : "border-ink/20 hover:border-ink"} ${v.stock <= 0 ? "line-through opacity-50" : ""}`}
                        >
                          {v.name}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {/* ¿Acústica o electroacústica? */}
              {preampOffered && !soldOut && (
                <fieldset className="mt-8">
                  <legend className="text-sm font-semibold">{isGuitar ? "¿Quieres que tu guitarra sea electroacústica?" : "¿Quieres que tu instrumento sea electroacústico?"}</legend>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {[
                      { on: false, title: isGuitar ? "Acústica" : "Acústico", text: "Como viene, sin micrófono" },
                      { on: true, title: isGuitar ? "Electroacústica" : "Electroacústico", text: `Con micrófono instalado, desde + ${formatCOP(preampFrom)}` },
                    ].map((o) => {
                      const selected = !!mic === o.on;
                      return (
                        <button
                          key={o.title}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setMicId(o.on ? (micId ?? preampMics[0].id) : undefined)}
                          className={`cursor-pointer rounded-2xl border p-4 text-left transition-colors ${selected ? "border-ink bg-ink text-bone" : "border-ink/20 hover:border-ink"}`}
                        >
                          <span className="block text-sm font-semibold">{o.title}</span>
                          <span className={`mt-0.5 block text-xs leading-snug ${selected ? "text-bone/75" : "text-warmgray"}`}>{o.text}</span>
                        </button>
                      );
                    })}
                  </div>
                  {mic && (
                    <div className="mt-3 rounded-3xl border border-ink/10 p-4">
                      <p className="text-sm leading-relaxed text-ink-soft">Elige el micrófono. El taller lo instala antes de entregarte el instrumento y el precio va según el que escojas.</p>
                      <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
                        {preampMics.map((m) => {
                          const on = mic.id === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              aria-pressed={on}
                              onClick={() => setMicId(m.id)}
                              className={`flex min-w-0 cursor-pointer flex-col rounded-2xl border p-2 text-left transition-colors ${on ? "border-ink bg-cream" : "border-ink/15 hover:border-ink/40"}`}
                            >
                              <span className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-cream">
                                <MicPhoto mic={m} sizes="(min-width: 1024px) 170px, 30vw" />
                                {on && (
                                  <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-ink text-bone">
                                    <Check className="size-3" aria-hidden />
                                  </span>
                                )}
                              </span>
                              <span className="mt-2 block text-xs font-semibold leading-tight sm:text-sm">{m.name}</span>
                              <span className="mt-auto block pt-1 text-xs tabular-nums text-brass-deep">+ {formatCOP(m.price)}</span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-3 text-xs text-ink-soft" aria-live="polite">
                        Con {mic.name.toLowerCase()}: <strong className="font-semibold text-ink">{formatCOP(product.price + mic.price)}</strong>
                      </p>
                    </div>
                  )}
                </fieldset>
              )}

              {/* Existencias */}
              <p className={`mt-6 flex items-center gap-2 text-sm font-medium ${soldOut ? "text-warmgray" : variant.stock <= 3 ? "text-brass-deep" : "text-ok"}`} aria-live="polite">
                <span className={`size-2 rounded-full ${soldOut ? "bg-warmgray" : variant.stock <= 3 ? "bg-brass" : "bg-ok"}`} />
                {soldOut ? "Agotado" : variant.stock <= 3 ? `Quedan ${variant.stock} en la sede` : "En existencia, listo para enviar"}
              </p>

              <div ref={buyRef} className="mt-5 flex flex-wrap gap-3">
                {soldOut ? (
                  <Button href={whatsappLink(`Hola, me interesa ${product.name} (ref. ${product.ref}) y aparece agotado. ¿Me avisan cuando llegue o me recomiendan algo parecido?`)} external className="flex-1">
                    <MessageCircle className="size-4" /> Avísenme cuando llegue
                  </Button>
                ) : (
                  <>
                    <div className="inline-flex items-center rounded-full border border-ink/20">
                      <button type="button" aria-label="Quitar una unidad" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} className="flex size-12 cursor-pointer items-center justify-center disabled:opacity-30">
                        <Minus className="size-4" />
                      </button>
                      <span className="w-6 text-center font-medium tabular-nums" aria-live="polite">{qty}</span>
                      <button type="button" aria-label="Agregar una unidad" onClick={() => setQty((q) => Math.min(variant.stock, 10, q + 1))} disabled={qty >= Math.min(variant.stock, 10)} className="flex size-12 cursor-pointer items-center justify-center disabled:opacity-30">
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <Button onClick={addMain} className="flex-1">
                      Añadir al carrito
                    </Button>
                  </>
                )}
              </div>
              <a
                href={whatsappLink(`Hola, tengo una pregunta sobre ${product.name} (ref. ${product.ref}).`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink underline decoration-brass decoration-2 underline-offset-4 hover:text-brass-deep"
              >
                <MessageCircle className="size-4" /> Pregúntale a un músico por WhatsApp
              </a>

              <ul className="mt-7 space-y-3 rounded-3xl bg-cream p-5 text-sm">
                <li className="flex gap-3">
                  <Truck className="mt-0.5 size-4 shrink-0 text-brass-deep" />
                  <span>
                    {product.price >= site.shipping.freeFrom ? <strong className="font-semibold">Envío gratis</strong> : <>Envío por {formatCOP(site.shipping.flat)}</>} a todo el país, en {site.shipping.days}.
                  </span>
                </li>
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-brass-deep" />
                  <span>{soldOut ? "Recogida en la sede cuando vuelva a haber." : "Recógelo hoy en la sede, sin costo."}</span>
                </li>
                <li className="flex gap-3">
                  <ReceiptText className="mt-0.5 size-4 shrink-0 text-brass-deep" />
                  <span>Expedimos factura electrónica con tus datos.</span>
                </li>
                <li className="flex gap-3">
                  <CreditCard className="mt-0.5 size-4 shrink-0 text-brass-deep" />
                  <span>
                    ¿A crédito? Lo tramitamos con Addi{" "}
                    <a href={whatsappLink(`Hola, quiero comprar ${product.name} (ref. ${product.ref}) a crédito con Addi.`)} target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-brass decoration-2 underline-offset-4 hover:text-brass-deep">
                      por WhatsApp
                    </a>
                    .
                  </span>
                </li>
                {product.warrantyMonths > 0 && (
                  <li className="flex gap-3">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brass-deep" />
                    <span>
                      Garantía de {product.warrantyMonths} {product.warrantyMonths === 1 ? "mes" : "meses"}, atendida en nuestro taller.
                    </span>
                  </li>
                )}
              </ul>

            </div>
          </div>
        </Container>
      </section>

      {/* Detalle: solo lo que el producto tenga (un producto recién creado en el panel puede no traerlo) */}
      {(product.description || product.includes.length > 0 || product.specs.length > 0) && (
      <section className="bg-cream py-16 lg:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
            <Reveal>
              <span className="eyebrow">Cómo suena y cómo se siente</span>
              <h2 className="mt-3 text-3xl font-semibold">Descripción</h2>
              {product.description && <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-ink-soft">{product.description}</p>}

              {product.includes.length > 0 && (
                <>
                  <h3 className="mt-10 text-xl font-semibold">Qué incluye</h3>
                  <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {product.includes.map((inc) => (
                      <li key={inc} className="flex gap-2 text-sm">
                        <Check className="mt-0.5 size-4 shrink-0 text-brass-deep" /> {inc}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Reveal>

            {product.specs.length > 0 && (
            <Reveal delay={0.1}>
              <h2 className="text-xl font-semibold">Ficha técnica</h2>
              <dl className="mt-5 divide-y divide-ink/10 overflow-hidden rounded-3xl bg-bone">
                {product.specs.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[40%_1fr] gap-4 px-5 py-3.5 text-sm">
                    <dt className="text-warmgray">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            )}
          </div>
        </Container>
      </section>
      )}

      {/* Completa tu equipo */}
      {complements.length > 0 && !soldOut && (
        <section className="bg-bone py-16 lg:py-24">
          <Container>
            <Reveal>
              <span className="eyebrow">Completa tu equipo</span>
              <h2 className="mt-3 text-3xl font-semibold">Le sirven a este instrumento</h2>
            </Reveal>
            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
              <ul className="grid gap-3">
                {complements.map((c) => {
                  const on = picked.includes(c.slug);
                  return (
                    <li key={c.slug}>
                      <label className={`flex cursor-pointer items-center gap-4 rounded-3xl border p-3 pr-5 transition-colors ${on ? "border-ink/30 bg-cream" : "border-ink/10"}`}>
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => setPicked((s) => (on ? s.filter((x) => x !== c.slug) : [...s, c.slug]))}
                          className="ml-2 size-4 shrink-0 cursor-pointer accent-[var(--color-brass-deep)]"
                        />
                        <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-bone">
                          <InstrumentArt art={c.art} accent={c.variants[0].hex} className="size-12" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold">{c.name}</span>
                          <span className="block truncate text-xs text-warmgray">{c.blurb}</span>
                        </span>
                        <span className="text-sm font-semibold tabular-nums">{formatCOP(c.price)}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              <div className="flex flex-col justify-between rounded-3xl bg-night p-6 text-bone">
                <div>
                  <p className="text-sm text-bone/60">Instrumento + {picked.length} {picked.length === 1 ? "accesorio" : "accesorios"}</p>
                  <p className="mt-1 font-serif text-3xl font-semibold tabular-nums">{formatCOP(product.price + (mic?.price ?? 0) + pickedTotal)}</p>
                </div>
                <Button
                  variant="brass"
                  className="mt-6 w-full"
                  onClick={() => {
                    complements.filter((c) => picked.includes(c.slug)).forEach((c) => add(c.slug, firstAvailable(c).id));
                    addMain();
                  }}
                >
                  Añadir todo al carrito
                </Button>
              </div>
            </div>
          </Container>
        </section>
      )}

      <PlayerDock show={!buyInView && !open} product={product} variant={variant} onAdd={addMain} label="Lo estás viendo" />
    </>
  );
}
