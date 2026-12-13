"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { InstrumentArt } from "@/components/art/InstrumentArt";
import { Equalizer } from "@/components/ui/Equalizer";
import type { Product, Variant } from "@/lib/catalog";
import { formatCOP } from "@/lib/format";
import { EASE } from "@/lib/motion";

/**
 * Barra acoplada al borde inferior con forma de reproductor: disco girando con el
 * instrumento en la etiqueta, ecualizador y el botón de compra. Es en lo que se
 * convierte la tarjeta grande cuando sale de la pantalla.
 */
export function PlayerDock({
  show,
  product,
  variant,
  onAdd,
  label = "Sonando en la tienda",
}: {
  show: boolean;
  product: Product;
  variant: Variant;
  onAdd: () => void;
  label?: string;
}) {
  const reduce = useReducedMotion();
  const soldOut = variant.stock <= 0;
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={reduce ? { opacity: 0 } : { y: "110%" }}
          animate={reduce ? { opacity: 1 } : { y: 0 }}
          exit={reduce ? { opacity: 0 } : { y: "110%" }}
          transition={{ duration: 0.45, ease: EASE }}
          className="fixed inset-x-0 bottom-0 z-40 lg:inset-x-auto lg:left-1/2 lg:w-[520px] lg:-translate-x-1/2"
        >
          <div className="flex items-center gap-3 rounded-t-[1.75rem] border border-b-0 border-white/10 bg-night/95 px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-3 text-bone shadow-[0_-12px_40px_-12px_rgba(0,0,0,0.6)] backdrop-blur sm:px-5">
            <Link href={`/producto/${product.slug}`} className="flex min-w-0 flex-1 items-center gap-3">
              {/* Disco */}
              <span aria-hidden className="relative flex size-14 shrink-0 items-center justify-center">
                <span className="absolute inset-0 animate-vinyl rounded-full bg-[repeating-radial-gradient(circle,#1c1814_0_2px,#0c0a08_2px_4px)] ring-1 ring-white/10" />
                <span className="relative flex size-8 items-center justify-center rounded-full bg-bone text-ink">
                  <InstrumentArt art={product.art} accent={variant.hex} className="size-7" />
                </span>
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-brass-soft">
                  <Equalizer className="h-3" /> {label}
                </span>
                <span className="mt-0.5 block truncate font-serif text-base leading-snug sm:text-lg">{product.name}</span>
                <span className="block truncate text-[0.72rem] text-bone/60">
                  {product.variants.length > 1 ? `${variant.name} · ` : ""}{formatCOP(product.price)}
                </span>
              </span>
            </Link>
            <button
              type="button"
              onClick={onAdd}
              disabled={soldOut}
              className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-brass px-4 text-sm font-semibold text-night transition-colors duration-300 hover:bg-brass-soft disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="size-4" aria-hidden />
              {soldOut ? "Agotado" : "Añadir"}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
