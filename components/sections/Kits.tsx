"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { InstrumentArt, SoundRings } from "@/components/art/InstrumentArt";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Product } from "@/lib/catalog";
import { formatCOP } from "@/lib/format";
import { EASE, viewportOnce } from "@/lib/motion";

/** Combos musicales: paquetes de instrumento y accesorios, con lo que trae cada uno a la vista. */
export function Kits({ kits }: { kits: Product[] }) {
  const { add } = useCart();
  return (
    <section className="on-dark relative overflow-hidden bg-night py-20 text-bone lg:py-28">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-brass/15 blur-[120px]" />
      <Container className="relative">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading dark eyebrow="Combo Musical" title="Todo para la primera clase, en una sola caja" intro="Armamos los combos con lo que casi siempre toca comprar después. Salen calibrados del taller y cuestan menos que cada cosa por separado." />
            <div className="mt-8">
              <Button href="/catalogo?kits=1" variant="outline-light">
                Ver todos los combos
              </Button>
            </div>
          </div>

          <ul className="grid gap-5 sm:grid-cols-2">
            {kits.map((kit, i) => {
              const variant = kit.variants[0];
              const saves = kit.compareAt ? kit.compareAt - kit.price : 0;
              return (
                <motion.li
                  key={kit.slug}
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportOnce}
                  transition={{ duration: 0.7, delay: i * 0.12, ease: EASE }}
                  whileHover={{ y: -6 }}
                  className="flex flex-col overflow-hidden rounded-3xl border border-bone/10 bg-ink"
                >
                  <Link href={`/producto/${kit.slug}`} className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-ink-soft/40">
                    <SoundRings className="absolute inset-0 m-auto size-[130%] animate-vinyl text-bone/[0.06] [animation-duration:80s]" />
                    <InstrumentArt art={kit.art} accent={variant.hex} className="relative size-44 text-bone" />
                    {saves > 0 && <span className="absolute left-4 top-4 rounded-full bg-brass px-3 py-1 text-xs font-semibold text-night">Ahorras {formatCOP(saves)}</span>}
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-xl font-semibold">
                      <Link href={`/producto/${kit.slug}`} className="hover:text-brass-soft">
                        {kit.name}
                      </Link>
                    </h3>
                    <ul className="mt-4 space-y-2 text-sm text-bone/70">
                      {kit.includes.map((inc) => (
                        <li key={inc} className="flex gap-2">
                          <Check className="mt-0.5 size-4 shrink-0 text-brass-soft" /> {inc}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                      <span className="font-serif text-2xl font-semibold tabular-nums">{formatCOP(kit.price)}</span>
                      <Button variant="brass" onClick={() => add(kit.slug, variant.id)} className="px-5">
                        Añadir
                      </Button>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}
