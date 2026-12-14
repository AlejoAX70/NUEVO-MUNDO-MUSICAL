"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CornerDownLeft, FileText, Search, Wrench, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { InstrumentArt } from "@/components/art/InstrumentArt";
import { useCatalog } from "@/components/CatalogProvider";
import { ProductPhoto } from "@/components/product/ProductPhoto";
import { totalStock } from "@/lib/catalog";
import { formatCOP } from "@/lib/format";
import { buildIndex, search, type SearchHit } from "@/lib/search";

const SUGGESTIONS = ["Tiple", "Guitarra electroacústica", "Cuerdas", "Calibración", "Envíos"];

function Thumb({ hit }: { hit: SearchHit }) {
  const box = "relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-cream text-ink";
  if (hit.kind === "product" && hit.product) {
    return (
      <span className={box}>
        <InstrumentArt art={hit.product.art} className="size-10" />
        <ProductPhoto src={hit.product.photo} alt="" />
      </span>
    );
  }
  if (hit.kind === "category" && hit.family) {
    return (
      <span className={box}>
        <InstrumentArt art={hit.family.art} className="size-10" />
      </span>
    );
  }
  return <span className={box}>{hit.kind === "service" ? <Wrench className="size-5" /> : <FileText className="size-5" />}</span>;
}

/**
 * Buscador: se abre desde la lupa del menú, con «/» o con Ctrl/⌘ + K. En el celular ocupa toda
 * la pantalla; en pantallas grandes es un panel bajo el menú. Flechas para moverse, Enter para ir.
 */
export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { products, families, mics } = useCatalog();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const index = useMemo(() => buildIndex({ products, families, mics }), [products, families, mics]);
  const results = useMemo(() => search(index, query), [index, query]);

  const groups = useMemo(
    () =>
      [
        { label: "Instrumentos y accesorios", hits: results.products.slice(0, 6), more: results.products.length },
        { label: "Familias y tipos", hits: results.categories.slice(0, 5), more: 0 },
        { label: "Taller", hits: results.services.slice(0, 4), more: 0 },
        { label: "Páginas", hits: results.pages.slice(0, 3), more: 0 },
      ].filter((g) => g.hits.length),
    [results]
  );
  const flat = useMemo(() => groups.flatMap((g) => g.hits), [groups]);
  const trimmed = query.trim();
  const allHref = `/catalogo?q=${encodeURIComponent(trimmed)}`;

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Tras la animación de entrada; en el celular esto abre el teclado
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (href: string) => {
    onClose();
    setQuery("");
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (flat.length) setActive((i) => (i + 1) % flat.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (flat.length) setActive((i) => (i - 1 + flat.length) % flat.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (flat[active]) go(flat[active].href);
      else if (trimmed) go(allHref);
    } else if (e.key === "Tab") {
      // El foco se queda dentro del buscador
      const nodes = e.currentTarget.querySelectorAll<HTMLElement>("input, button, a[href]");
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  let counter = -1;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70]" onKeyDown={onKeyDown}>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} className="absolute inset-0 bg-night/55" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Buscar en la tienda"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-0 flex flex-col bg-bone sm:inset-x-0 sm:bottom-auto sm:top-20 sm:mx-auto sm:max-h-[min(78vh,720px)] sm:w-[min(92vw,680px)] sm:overflow-hidden sm:rounded-3xl sm:shadow-lift"
          >
            <div className="flex items-center gap-2 border-b border-ink/10 px-4 py-3 sm:px-5">
              <Search className="size-5 shrink-0 text-warmgray" aria-hidden />
              <input
                ref={inputRef}
                type="search"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Busca un instrumento, una marca o un servicio"
                aria-label="Buscar en la tienda"
                role="combobox"
                aria-expanded={flat.length > 0}
                aria-controls="resultados-busqueda"
                aria-activedescendant={flat[active] ? `resultado-${active}` : undefined}
                // 16 px: con menos, el iPhone acerca la página al enfocar
                className="min-h-12 w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-warmgray [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button type="button" onClick={() => { setQuery(""); inputRef.current?.focus(); }} className="shrink-0 cursor-pointer rounded-full px-3 py-2 text-sm font-medium text-ink-soft hover:bg-cream">
                  Borrar
                </button>
              )}
              <button type="button" onClick={onClose} aria-label="Cerrar el buscador" className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-cream">
                <X className="size-5" />
              </button>
            </div>

            <div ref={listRef} id="resultados-busqueda" role="listbox" aria-label="Resultados" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-3 sm:px-3">
              {!trimmed && (
                <div className="px-3 py-2">
                  <p className="text-sm font-medium text-ink-soft">Prueba con</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button key={s} type="button" onClick={() => { setQuery(s); inputRef.current?.focus(); }} className="min-h-11 cursor-pointer rounded-full border border-ink/15 px-4 text-sm font-medium text-ink hover:bg-cream">
                        {s}
                      </button>
                    ))}
                  </div>
                  <p className="mt-6 text-sm font-medium text-ink-soft">Familias</p>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {families.map((f) => (
                      <button key={f.id} type="button" onClick={() => go(`/catalogo?familia=${f.id}`)} className="flex min-h-14 cursor-pointer items-center gap-2 rounded-2xl bg-cream p-2 text-left text-sm font-medium text-ink hover:bg-sand">
                        <InstrumentArt art={f.art} className="size-9 shrink-0" />
                        {f.short}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {trimmed && !flat.length && (
                <div className="px-3 py-8 text-center">
                  <p className="font-serif text-xl font-semibold text-ink">No encontramos «{trimmed}»</p>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">Revisa la ortografía o busca por tipo de instrumento. Si lo necesitas, escríbenos y lo conseguimos.</p>
                  <button type="button" onClick={() => go("/contacto")} className="mt-5 min-h-11 cursor-pointer rounded-full bg-ink px-5 text-sm font-semibold text-bone">
                    Escríbenos
                  </button>
                </div>
              )}

              {groups.map((g) => (
                <div key={g.label} role="group" aria-label={g.label} className="mb-2">
                  <p className="px-3 pb-1 pt-2 text-xs font-semibold text-warmgray">{g.label}</p>
                  {g.hits.map((hit) => {
                    counter++;
                    const i = counter;
                    const out = hit.product ? totalStock(hit.product) <= 0 : false;
                    return (
                      <a
                        key={`${hit.kind}-${hit.id}`}
                        id={`resultado-${i}`}
                        data-index={i}
                        role="option"
                        aria-selected={i === active}
                        href={hit.href}
                        onClick={(e) => { e.preventDefault(); go(hit.href); }}
                        onPointerMove={() => setActive(i)}
                        className={`flex min-h-16 items-center gap-3 rounded-2xl px-3 py-2 ${i === active ? "bg-cream" : ""}`}
                      >
                        <Thumb hit={hit} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-ink">{hit.title}</span>
                          <span className="block truncate text-xs text-ink-soft">{hit.subtitle}</span>
                        </span>
                        {hit.product && (
                          <span className="shrink-0 text-right">
                            <span className="block font-serif text-sm font-semibold tabular-nums text-ink">{formatCOP(hit.product.price)}</span>
                            {out && <span className="block text-[0.7rem] text-warmgray">Agotado</span>}
                          </span>
                        )}
                      </a>
                    );
                  })}
                  {g.more > g.hits.length && (
                    <button type="button" onClick={() => go(allHref)} className="mx-3 mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-brass-deep hover:underline">
                      Ver los {g.more} resultados <ArrowRight className="size-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="hidden items-center justify-between gap-4 border-t border-ink/10 px-5 py-2.5 text-xs text-warmgray sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <CornerDownLeft className="size-3.5" /> Enter para abrir · flechas para moverte · Esc para cerrar
              </span>
              <span aria-live="polite">{trimmed ? `${results.total} ${results.total === 1 ? "resultado" : "resultados"}` : ""}</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
