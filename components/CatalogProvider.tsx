"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Family, Product } from "@/lib/catalog";
import type { PreampMic } from "@/lib/workshop";
import type { StoreBanners } from "@/lib/storefront/catalog";

interface CatalogCtx {
  connected: boolean;
  paymentsEnabled: boolean;
  families: Family[];
  products: Product[];
  getProduct: (slug: string) => Product | undefined;
  getFamily: (id: string) => Family | undefined;
  /** Micrófonos de la pre-amplificación que se pueden pedir hoy */
  mics: PreampMic[];
  getMic: (id?: string) => PreampMic | undefined;
  /** Lo que cuesta el envío a domicilio cuando no es gratis */
  shippingFlat: number;
  /** Diagnóstico por Meet con reserva en línea; `null` = no se agenda en línea */
  meet: CatalogProps["meet"];
  /** Banners del panel que se ven hoy */
  banners: StoreBanners;
}

const Ctx = createContext<CatalogCtx | null>(null);

/** El catálogo se lee una vez en el servidor (app/layout.tsx) y llega aquí a todos los componentes. */
export interface CatalogProps {
  families: Family[];
  products: Product[];
  connected: boolean;
  paymentsEnabled: boolean;
  mics: PreampMic[];
  shipping: { price: number };
  meet: { serviceId: string; price: number; durationMinutes: number; maxAdvanceDays: number } | null;
  banners: StoreBanners;
}

export function CatalogProvider({ children, families, products, connected, paymentsEnabled, mics, shipping, meet, banners }: CatalogProps & { children: ReactNode }) {
  const value = useMemo<CatalogCtx>(() => {
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    const byId = new Map(families.map((f) => [f.id, f]));
    return {
      connected,
      paymentsEnabled,
      families,
      products,
      getProduct: (s) => bySlug.get(s),
      getFamily: (id) => byId.get(id),
      mics,
      getMic: (id) => (id ? mics.find((m) => m.id === id) : undefined),
      shippingFlat: shipping.price,
      meet,
      banners,
    };
  }, [families, products, connected, paymentsEnabled, mics, shipping.price, meet, banners]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCatalog() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCatalog va dentro de <CatalogProvider>");
  return ctx;
}
