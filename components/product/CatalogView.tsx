"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { InstrumentArt } from "@/components/art/InstrumentArt";
import { Container } from "@/components/ui/Container";
import { totalStock } from "@/lib/catalog";
import { buildIndex, search } from "@/lib/search";
import { useCatalog } from "@/components/CatalogProvider";
import { formatCOP } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { PreampBanner } from "@/components/sections/PreampBanner";
import { ProductCard } from "./ProductCard";

type Sort = "destacados" | "precio-asc" | "precio-desc" | "nuevos" | "descuento";

const SORTS: { id: Sort; label: string }[] = [
  { id: "destacados", label: "Destacados" },
  { id: "nuevos", label: "Lo más nuevo" },
  { id: "precio-asc", label: "Precio: menor a mayor" },
  { id: "precio-desc", label: "Precio: mayor a menor" },
  { id: "descuento", label: "Mayor descuento" },
];

const PRICE_STEPS = [300_000, 1_000_000, 2_000_000];

export function CatalogView({
  initialFamily,
  initialSub,
  initialQuery,
}: {
  initialFamily?: string;
  initialSub?: string;
  /** Texto del buscador (`/catalogo?q=`): deja solo los productos que coinciden */
  initialQuery?: string;
}) {
  const { families, products, getFamily, mics } = useCatalog();
  // Productos que coinciden con la búsqueda, con su puntaje (mejor coincidencia primero)
  const matches = useMemo(() => {
    if (!initialQuery) return null;
    const found = search(buildIndex({ products, families, mics }), initialQuery).products;
    return new Map(found.map((h, i) => [h.id, i]));
  }, [initialQuery, products, families, mics]);
  const [family, setFamilyState] = useState<string | undefined>(initialFamily);
  // Tipo dentro de la familia (tiples, requintos…): se reinicia al cambiar de familia.
  const [sub, setSub] = useState<string | undefined>(initialSub);
  const setFamily = (id: string | undefined) => {
    setFamilyState(id);
    setSub(undefined);
  };
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  // Al buscar se muestra también lo agotado: quien busca un modelo quiere saber si existe
  const [onlyAvailable, setOnlyAvailable] = useState(!initialQuery);
  const [sort, setSort] = useState<Sort>("destacados");
  const [panel, setPanel] = useState(false);

  const base = useMemo(
    () =>
      products.filter(
        (p) =>
          (!matches || matches.has(p.slug)) &&
          (!family || p.family === family) &&
          (!sub || p.sub === sub) &&
          (!onlyAvailable || totalStock(p) > 0) &&
          (maxPrice === null || p.price <= maxPrice)
      ),
    [products, matches, family, sub, onlyAvailable, maxPrice]
  );

  const list = useMemo(() => {
    const out = base;
    const off = (p: (typeof out)[number]) => (p.compareAt ? 1 - p.price / p.compareAt : 0);
    switch (sort) {
      case "precio-asc":
        return [...out].sort((a, b) => a.price - b.price);
      case "precio-desc":
        return [...out].sort((a, b) => b.price - a.price);
      case "nuevos":
        return [...out].sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
      case "descuento":
        return [...out].sort((a, b) => off(b) - off(a));
      default:
        return matches ? [...out].sort((a, b) => (matches.get(a.slug) ?? 0) - (matches.get(b.slug) ?? 0)) : out;
    }
  }, [base, sort, matches]);

  const fam = family ? getFamily(family) : undefined;
  const subs = fam?.subfamilies ?? [];
  const subLabel = subs.find((x) => x.id === sub)?.label;
  // Cuántos hay de cada tipo en la familia (con «solo lo que hay en existencia»).
  const subCount = (id: string) =>
    products.filter((p) => p.family === family && p.sub === id && (!onlyAvailable || totalStock(p) > 0)).length;
  const active = (sub ? 1 : 0) + (maxPrice !== null ? 1 : 0);
  const clear = () => {
    setSub(undefined);
    setMaxPrice(null);
  };

  const check = "size-4 shrink-0 cursor-pointer accent-[var(--color-brass-deep)]";
  const filters = (
    <div className="space-y-8">
      {subs.length > 0 && (
        <nav aria-label="Tipo de instrumento">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-warmgray">Tipo de instrumento</p>
          <ul className="mt-3 space-y-0.5">
            {[{ id: undefined as string | undefined, label: `Todo en ${fam!.short.toLowerCase()}` }, ...subs].map((x) => {
              const selected = sub === x.id;
              const n = x.id ? subCount(x.id) : null;
              return (
                <li key={x.id ?? "todo"}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSub(x.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${selected ? "bg-ink font-semibold text-bone" : "text-ink-soft hover:bg-cream hover:text-ink"}`}
                  >
                    <span>{x.label}</span>
                    {n !== null && <span className={`text-xs tabular-nums ${selected ? "text-bone/70" : "text-warmgray"}`}>{n}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-cream p-4 text-sm font-medium">
        Solo lo que hay en existencia
        <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} className={check} />
      </label>

      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-[0.2em] text-warmgray">Precio</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRICE_STEPS.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={maxPrice === p}
              onClick={() => setMaxPrice(maxPrice === p ? null : p)}
              className={`cursor-pointer rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${maxPrice === p ? "border-ink bg-ink text-bone" : "border-ink/20 hover:border-ink"}`}
            >
              Hasta {formatCOP(p)}
            </button>
          ))}
        </div>
      </fieldset>

      {active > 0 && (
        <button type="button" onClick={clear} className="cursor-pointer text-sm font-semibold text-brass-deep underline underline-offset-4">
          Quitar filtros ({active})
        </button>
      )}
    </div>
  );

  return (
    <section className="bg-bone py-10 lg:py-14">
      <Container>
        {/* Familias */}
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          <button
            type="button"
            onClick={() => setFamily(undefined)}
            aria-pressed={!family}
            className={`shrink-0 cursor-pointer rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${!family ? "border-ink bg-ink text-bone" : "border-ink/15 hover:border-ink"}`}
          >
            Todo
          </button>
          {families.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFamily(f.id)}
              aria-pressed={family === f.id}
              className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-4 text-sm font-medium transition-colors ${family === f.id ? "border-ink bg-ink text-bone" : "border-ink/15 hover:border-ink"}`}
            >
              <span className={`flex size-7 items-center justify-center rounded-full ${family === f.id ? "bg-bone text-ink" : "bg-cream"}`}>
                <InstrumentArt art={f.art} className="size-6" />
              </span>
              {f.short}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-14">
          <aside className="hidden lg:block">
            <div className="sticky top-32">{filters}</div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-5">
              <p className="text-sm text-ink-soft" aria-live="polite">
                <strong className="font-semibold text-ink">{list.length}</strong> {list.length === 1 ? "producto" : "productos"}
                {subLabel ? ` en ${subLabel.toLowerCase()}` : fam ? ` en ${fam.label.toLowerCase()}` : ""}
                {initialQuery && (
                  <>
                    {" "}para «{initialQuery}».{" "}
                    <Link href="/catalogo" className="font-semibold text-brass-deep underline underline-offset-4">
                      Quitar la búsqueda
                    </Link>
                  </>
                )}
              </p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setPanel(true)} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-ink/20 px-4 text-sm font-medium lg:hidden">
                  <SlidersHorizontal className="size-4" /> Filtros{active ? ` (${active})` : ""}
                </button>
                <label className="sr-only" htmlFor="orden">
                  Ordenar por
                </label>
                <select id="orden" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="min-h-11 cursor-pointer rounded-full border border-ink/20 bg-bone px-4 text-sm font-medium">
                  {SORTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {list.length === 0 ? (
              <div className="py-24 text-center">
                <p className="font-serif text-2xl font-semibold">{initialQuery ? `No encontramos «${initialQuery}».` : "No hay nada con esos filtros."}</p>
                <p className="mt-2 text-ink-soft">{initialQuery ? "Revisa la ortografía o busca por tipo de instrumento." : "Prueba a quitar alguno o a incluir lo agotado."}</p>
                <button type="button" onClick={() => { clear(); setOnlyAvailable(false); }} className="mt-6 cursor-pointer text-sm font-semibold text-brass-deep underline underline-offset-4">
                  Ver todo
                </button>
              </div>
            ) : (
              <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 xl:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {list.map((p) => (
                    <motion.li
                      key={p.slug}
                      layout
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      <ProductCard product={p} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}

            {family === "cuerdas" && <PreampBanner />}

            {fam?.guide && (
              <div className="mt-20 rounded-3xl bg-cream p-7 sm:p-10">
                <span className="eyebrow">Cómo elegir</span>
                <h2 className="mt-3 text-2xl font-semibold sm:text-3xl">{fam.label}: por dónde empezar</h2>
                <p className="mt-4 max-w-3xl leading-relaxed text-ink-soft">{fam.guide}</p>
              </div>
            )}
          </div>
        </div>
      </Container>

      {/* Filtros en móvil */}
      <AnimatePresence>
        {panel && (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPanel(false)} className="absolute inset-0 bg-night/55" />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filtros"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.4, ease: EASE }}
              className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-[1.75rem] bg-bone p-6 pb-10"
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-semibold">Filtros</h2>
                <button type="button" onClick={() => setPanel(false)} aria-label="Cerrar filtros" className="flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-cream">
                  <X className="size-5" />
                </button>
              </div>
              {filters}
              <button type="button" onClick={() => setPanel(false)} className="mt-8 min-h-12 w-full cursor-pointer rounded-full bg-ink text-sm font-semibold text-bone">
                Ver {list.length} {list.length === 1 ? "producto" : "productos"}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
