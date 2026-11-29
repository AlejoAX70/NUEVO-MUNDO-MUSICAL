"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState } from "react";
import { InstrumentArt, SoundRings } from "@/components/art/InstrumentArt";
import { useCart } from "@/components/cart/CartProvider";
import { Equalizer } from "@/components/ui/Equalizer";
import { firstAvailable, totalStock, type Product } from "@/lib/catalog";
import { discountPercent, formatCOP } from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const [variantId, setVariantId] = useState(firstAvailable(product).id);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const off = discountPercent(product.price, product.compareAt);
  const allOut = totalStock(product) <= 0;
  const colors = product.variants.filter((v, i, a) => a.findIndex((o) => o.hex === v.hex) === i);

  return (
    <motion.article whileHover={{ y: -6 }} transition={{ duration: 0.3 }} className="group relative flex h-full flex-col">
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl bg-cream transition-shadow duration-300 group-hover:shadow-lift">
        <SoundRings className="absolute inset-0 m-auto size-[120%] text-ink/[0.07] transition-transform duration-[1400ms] ease-out group-hover:rotate-90" />
        <InstrumentArt
          art={product.art}
          accent={variant.hex}
          className={`relative size-[70%] text-ink drop-shadow-[0_12px_10px_rgba(23,19,15,0.18)] transition-transform duration-700 ease-out group-hover:scale-105 group-hover:-rotate-3 ${allOut ? "opacity-40" : ""}`}
        />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {allOut ? (
            <span className="rounded-full bg-ink/80 px-2.5 py-1 text-[0.68rem] font-semibold text-bone">Agotado</span>
          ) : (
            <>
              {off > 0 && <span className="rounded-full bg-ink px-2.5 py-1 text-[0.68rem] font-semibold text-bone">−{off}%</span>}
              {product.isKit && <span className="rounded-full bg-brass px-2.5 py-1 text-[0.68rem] font-semibold text-night">Kit completo</span>}
              {product.isNew && <span className="rounded-full bg-bone px-2.5 py-1 text-[0.68rem] font-semibold text-ink">Nuevo</span>}
            </>
          )}
        </div>
        {product.hasDemo && (
          <span title="Con demo de sonido" className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-bone text-brass-deep">
            <Equalizer className="h-3" bars={3} playing={false} />
          </span>
        )}
        {!allOut && variant.stock > 0 && (
          <button
            type="button"
            onClick={() => add(product.slug, variant.id)}
            aria-label={`Añadir ${product.name} al carrito`}
            className="absolute bottom-3 right-3 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full bg-ink text-bone opacity-100 transition-all duration-300 hover:bg-brass-deep lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100"
          >
            <Plus className="size-5" />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col px-1 pt-4">
        <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-warmgray">
          {product.brand} · {product.type}
        </p>
        <h3 className="mt-1 font-sans text-[0.95rem] leading-snug font-semibold tracking-normal text-ink">
          <Link href={`/producto/${product.slug}`} className="after:absolute after:inset-0 hover:text-brass-deep">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className="leading-none">
            <span className="font-serif text-lg font-semibold tabular-nums text-ink">{formatCOP(product.price)}</span>
            {product.compareAt && <span className="ml-2 text-xs text-warmgray line-through">{formatCOP(product.compareAt)}</span>}
          </p>
          {colors.length > 1 && (
            <div className="relative z-10 flex gap-1">
              {colors.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  aria-label={`Ver en ${v.name}`}
                  title={v.name}
                  onClick={() => setVariantId(v.id)}
                  className={`size-5 cursor-pointer rounded-full border border-bone ring-1 transition-all ${v.id === variant.id ? "ring-ink" : "ring-ink/20"}`}
                  style={{ backgroundColor: v.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
