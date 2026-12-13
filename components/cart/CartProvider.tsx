"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { type Product, type Variant } from "@/lib/catalog";
import { useCatalog } from "@/components/CatalogProvider";
import { useSound } from "@/lib/sound";
import { type PreampMic } from "@/lib/workshop";

export interface CartLine {
  slug: string;
  variantId: string;
  qty: number;
  /** Pre-amplificación: micrófono que el taller instala en el instrumento (`preampMics`) */
  mic?: string;
}

export interface ResolvedLine extends CartLine {
  product: Product;
  variant: Variant;
  /** Micrófono elegido; su precio ya está sumado en `total` */
  preamp?: PreampMic;
  total: number;
}

/** Línea de una orden de taller. Solo las de `service` cuentan para la comisión; los envíos no. */
export interface WorkshopLine {
  kind: "service" | "shipping";
  title: string;
  detail: string;
  amount: number;
  /** Sin precio fijo: el taller lo cotiza después de revisar el instrumento */
  quoted?: boolean;
}

/** Orden de taller armada en /taller, pendiente de pago */
export interface WorkshopDraft {
  serviceId: string;
  instrument: string;
  model: string;
  problem: string;
  lines: WorkshopLine[];
}

interface CartContext {
  workshop: WorkshopDraft | null;
  setWorkshop: (draft: WorkshopDraft | null) => void;
  workshopTotal: number;
  /** Productos + orden de taller */
  total: number;
  lines: ResolvedLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (slug: string, variantId: string, qty?: number, mic?: string) => void;
  setQty: (slug: string, variantId: string, qty: number, mic?: string) => void;
  remove: (slug: string, variantId: string, mic?: string) => void;
  clear: () => void;
  /** Vacía solo los productos (al aprobarse el pago): la orden de taller no se paga en línea y se conserva */
  clearLines: () => void;
}

const Ctx = createContext<CartContext | null>(null);
const KEY = "nmm_cart";
const WORKSHOP_KEY = "nmm_taller";
const MAX = 10;
/** El mismo instrumento con y sin micrófono (o con otro micrófono) son líneas distintas. */
const same = (l: CartLine, slug: string, variantId: string, mic?: string) =>
  l.slug === slug && l.variantId === variantId && (l.mic ?? "") === (mic ?? "");

export function CartProvider({ children }: { children: ReactNode }) {
  const { getProduct, getMic } = useCatalog();
  const [raw, setRaw] = useState<CartLine[]>([]);
  const [workshop, setWorkshopState] = useState<WorkshopDraft | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const { chord } = useSound();

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) setRaw(saved);
      const draft = JSON.parse(localStorage.getItem(WORKSHOP_KEY) ?? "null");
      if (draft && Array.isArray(draft.lines)) setWorkshopState(draft);
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(raw));
      if (workshop) localStorage.setItem(WORKSHOP_KEY, JSON.stringify(workshop));
      else localStorage.removeItem(WORKSHOP_KEY);
    } catch {}
  }, [raw, workshop, ready]);

  const setWorkshop = useCallback(
    (draft: WorkshopDraft | null) => {
      setWorkshopState(draft);
      if (draft) {
        setOpen(true);
        chord([0, 4, 7, 12]);
      }
    },
    [chord]
  );

  const add = useCallback(
    (slug: string, variantId: string, qty = 1, mic?: string) => {
      setRaw((prev) => {
        const i = prev.findIndex((l) => same(l, slug, variantId, mic));
        if (i === -1) return [...prev, { slug, variantId, qty: Math.min(qty, MAX), ...(mic ? { mic } : {}) }];
        return prev.map((l, j) => (j === i ? { ...l, qty: Math.min(l.qty + qty, MAX) } : l));
      });
      setOpen(true);
      chord([0, 4, 7, 12]);
    },
    [chord]
  );

  const setQty = useCallback((slug: string, variantId: string, qty: number, mic?: string) => {
    setRaw((prev) => prev.map((l) => (same(l, slug, variantId, mic) ? { ...l, qty: Math.max(1, Math.min(qty, MAX)) } : l)));
  }, []);

  const remove = useCallback((slug: string, variantId: string, mic?: string) => {
    setRaw((prev) => prev.filter((l) => !same(l, slug, variantId, mic)));
  }, []);

  const clear = useCallback(() => {
    setRaw([]);
    setWorkshopState(null);
  }, []);

  const clearLines = useCallback(() => setRaw([]), []);

  const value = useMemo<CartContext>(() => {
    const lines = raw.flatMap<ResolvedLine>((l) => {
      const product = getProduct(l.slug);
      const variant = product?.variants.find((v) => v.id === l.variantId);
      const preamp = getMic(l.mic);
      return product && variant ? [{ ...l, product, variant, preamp, total: ((variant.price ?? product.price) + (preamp?.price ?? 0)) * l.qty }] : [];
    });
    const subtotal = lines.reduce((n, l) => n + l.total, 0);
    const workshopTotal = workshop?.lines.reduce((n, l) => n + l.amount, 0) ?? 0;
    return {
      workshop,
      setWorkshop,
      workshopTotal,
      total: subtotal + workshopTotal,
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0) + (workshop ? 1 : 0),
      subtotal,
      open,
      setOpen,
      add,
      setQty,
      remove,
      clear,
      clearLines,
    };
  }, [raw, workshop, setWorkshop, open, add, setQty, remove, clear, clearLines, getProduct, getMic]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart fuera de CartProvider");
  return ctx;
}
