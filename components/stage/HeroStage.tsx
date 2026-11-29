"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { firstAvailable, type Product, type Variant } from "@/lib/catalog";
import { PlayerDock } from "./PlayerDock";

/** Estado del instrumento destacado del inicio: lo comparten el hero y el reproductor acoplado. */
interface StageState {
  product: Product;
  variant: Variant;
  setVariantId: (id: string) => void;
  docked: boolean;
  setDocked: (v: boolean) => void;
  addFeatured: () => void;
}

const Ctx = createContext<StageState | null>(null);

export function useStage() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStage fuera de StageProvider");
  return ctx;
}

export function StageProvider({ product, children }: { product: Product; children: ReactNode }) {
  const [variantId, setVariantId] = useState(firstAvailable(product).id);
  const [docked, setDocked] = useState(false);
  const { add } = useCart();
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];

  const value = useMemo<StageState>(
    () => ({ product, variant, setVariantId, docked, setDocked, addFeatured: () => add(product.slug, variant.id) }),
    [product, variant, docked, add]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Al dejar el hero atrás, el instrumento destacado queda abajo como reproductor. */
export function StageDock() {
  const { docked, product, variant, addFeatured } = useStage();
  const { open } = useCart();
  return <PlayerDock show={docked && !open} product={product} variant={variant} onAdd={addFeatured} />;
}
