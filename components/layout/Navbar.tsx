"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Menu, Search, ShoppingBag, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { InstrumentArt } from "@/components/art/InstrumentArt";
import { SearchDialog } from "@/components/search/SearchDialog";
import { PromoBar } from "@/components/banners/PromoBar";
import { useCart } from "@/components/cart/CartProvider";
import { VibratingString } from "@/components/ui/VibratingString";
import { useCatalog } from "@/components/CatalogProvider";
import { useSiteContent } from "@/components/SiteContentProvider";
import { EASE } from "@/lib/motion";
import { nav } from "@/lib/site";
import { useSound } from "@/lib/sound";
import { Logo } from "./Logo";

const NOTES = [0, 2, 4, 7, 9];

function NavLink({
  href,
  label,
  index,
  onClick,
  onPointerDown,
  expanded,
}: {
  href: string;
  label: string;
  index: number;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  onPointerDown?: (e: PointerEvent<HTMLAnchorElement>) => void;
  expanded?: boolean;
}) {
  const [hits, setHits] = useState(0);
  const { pluck } = useSound();
  return (
    <Link
      href={href}
      onClick={onClick}
      onPointerDown={onPointerDown}
      aria-expanded={expanded}
      onPointerEnter={() => {
        setHits((n) => n + 1);
        pluck(NOTES[index % NOTES.length]);
      }}
      className="group/nl relative py-2 text-sm font-medium text-ink transition-colors duration-300 hover:text-brass-deep"
    >
      {label}
      <VibratingString pluckOnView={false} trigger={hits} className="pointer-events-none absolute inset-x-0 -bottom-1.5 w-full text-brass opacity-0 transition-opacity duration-300 group-hover/nl:opacity-100" />
    </Link>
  );
}

export function Navbar() {
  const { families, banners } = useCatalog();
  const { c } = useSiteContent();
  const { count, setOpen } = useCart();
  const { enabled, toggle, pluck } = useSound();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [searching, setSearching] = useState(false);
  // «/» o Ctrl/⌘ + K abren el buscador (salvo que ya se esté escribiendo en un campo)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setMenu(false);
        setSearching(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const noteLeft = useTransform(progress, (v) => `${v * 100}%`);

  // Panel de familias (escritorio y tablet en horizontal). Va por estado y no por :hover,
  // porque en pantallas táctiles el hover se queda pegado y el panel no se cerraba.
  const [fam, setFam] = useState(false);
  const famRef = useRef<HTMLDivElement>(null);
  const byTouch = useRef(false);

  useEffect(() => {
    setMenu(false);
    setFam(false);
  }, [pathname]);
  // Tocar fuera del panel lo cierra
  useEffect(() => {
    if (!fam) return;
    const onDown = (e: globalThis.PointerEvent) => {
      if (!famRef.current?.contains(e.target as Node)) setFam(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFam(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [fam]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menu]);

  return (
    <header className="sticky top-0 z-50">
      {/* Promesas, sin cinta en movimiento. Si el panel tiene una barra de aviso encendida, va en su lugar */}
      <div className="bg-night text-bone/85">
        <PromoBar />
        <div className={`mx-auto ${banners.bar.length ? "!hidden" : ""}`}>
        <div data-cms="franja" className="mx-auto flex max-w-7xl items-center justify-center gap-x-6 px-5 py-2 text-[0.7rem] tracking-wide sm:justify-between sm:px-8 lg:px-12">
          {/* El primero se ve siempre; el segundo desde tableta y los demás desde escritorio */}
          {c.franja.paragraphs.filter(Boolean).map((text, i) => (
            <span key={i} className={i === 0 ? undefined : i === 1 ? "hidden sm:inline" : "hidden md:inline"}>
              {text}
            </span>
          ))}
        </div>
        </div>
      </div>

      <div className="glass relative border-b border-ink/10">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Logo />

          <nav aria-label="Principal" className="hidden items-center gap-7 lg:flex">
            {nav.map((item, i) =>
              i === 0 ? (
                <div
                  key={item.href}
                  ref={famRef}
                  className="relative"
                  onPointerEnter={(e) => e.pointerType === "mouse" && setFam(true)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && setFam(false)}
                  onFocus={(e) => (e.target as HTMLElement).matches(":focus-visible") && setFam(true)}
                  onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFam(false)}
                >
                  <NavLink
                    {...item}
                    index={i}
                    expanded={fam}
                    onPointerDown={(e) => {
                      byTouch.current = e.pointerType !== "mouse";
                    }}
                    onClick={(e) => {
                      // Con el dedo: el primer toque abre el panel; el segundo va al catálogo.
                      if (byTouch.current && !fam) {
                        e.preventDefault();
                        setFam(true);
                      } else {
                        setFam(false);
                      }
                    }}
                  />
                  {/* Panel de familias */}
                  <div
                    className={`absolute left-1/2 top-full w-[640px] -translate-x-1/2 pt-4 transition-all duration-300 ${fam ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0"}`}
                  >
                    <div className="grid grid-cols-2 gap-1 rounded-3xl border border-ink/10 bg-bone p-3 shadow-lift">
                      {families.map((f) => (
                        <Link
                          key={f.id}
                          href={`/catalogo?familia=${f.id}`}
                          onClick={(e) => {
                            setFam(false);
                            e.currentTarget.blur();
                          }}
                          className="flex items-center gap-3 rounded-2xl p-2.5 transition-colors duration-200 hover:bg-cream"
                        >
                          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-cream text-ink">
                            <InstrumentArt art={f.art} className="size-10" />
                          </span>
                          <span>
                            <span className="block text-sm font-semibold text-ink">{f.label}</span>
                            <span className="block text-xs leading-snug text-warmgray">{f.blurb}</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <NavLink key={item.href} {...item} index={i} />
              )
            )}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMenu(false);
                setSearching(true);
              }}
              aria-label="Buscar en la tienda"
              title="Buscar"
              className="flex size-11 cursor-pointer items-center justify-center rounded-full text-ink transition-colors duration-300 hover:bg-cream"
            >
              <Search className="size-[18px]" />
            </button>
            <button
              type="button"
              onClick={toggle}
              aria-pressed={enabled}
              aria-label={enabled ? "Apagar el sonido del sitio" : "Encender el sonido del sitio"}
              title={enabled ? "Sonido encendido" : "Sonido apagado"}
              className={`flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-300 ${enabled ? "bg-brass text-night" : "text-ink hover:bg-cream"}`}
            >
              {enabled ? <Volume2 className="size-[18px]" /> : <VolumeX className="size-[18px]" />}
            </button>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={`Abrir el carrito, ${count} ${count === 1 ? "producto" : "productos"}`}
              className="relative flex size-11 cursor-pointer items-center justify-center rounded-full text-ink transition-colors duration-300 hover:bg-cream"
            >
              <ShoppingBag className="size-[18px]" />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18 }}
                    className="absolute right-0.5 top-0.5 flex size-5 items-center justify-center rounded-full bg-brass text-[0.65rem] font-bold text-night"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button
              type="button"
              onClick={() => setMenu((v) => !v)}
              aria-expanded={menu}
              aria-label={menu ? "Cerrar menú" : "Abrir menú"}
              className="flex size-11 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-cream lg:hidden"
            >
              {menu ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Avance de lectura: una línea de pentagrama con la nota en la punta */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -bottom-px h-0.5">
          <motion.div style={{ scaleX: progress }} className="h-full origin-left bg-brass" />
          <motion.span style={{ left: noteLeft }} className="absolute -top-[5px] -ml-1.5 block size-3 rounded-full bg-brass shadow-glow" />
        </div>
      </div>

      <SearchDialog open={searching} onClose={() => setSearching(false)} />

      <AnimatePresence>
        {menu && (
          <motion.nav
            aria-label="Menú móvil"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            // Cualquier enlace del menú lo cierra, aunque lleve a la misma página con otro filtro
            onClick={(e) => (e.target as HTMLElement).closest("a") && setMenu(false)}
            className="fixed inset-x-0 bottom-0 top-[104px] z-40 overflow-y-auto bg-bone px-6 py-8 lg:hidden"
          >
            <ul className="space-y-1">
              {nav.map((item, i) => (
                <motion.li
                  key={item.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.06, duration: 0.4, ease: EASE }}
                >
                  <Link href={item.href} className="block py-3 font-serif text-3xl font-semibold text-ink">
                    {item.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="mt-8 grid grid-cols-2 gap-2">
              {families.map((f, i) => (
                <Link
                  key={f.id}
                  href={`/catalogo?familia=${f.id}`}
                  onPointerDown={() => pluck([3, 5, 7, 8, 10, 12][i % 6])}
                  className="flex items-center gap-2 rounded-2xl bg-cream p-2.5 text-sm font-medium text-ink"
                >
                  <InstrumentArt art={f.art} className="size-9 shrink-0" />
                  {f.short}
                </Link>
              ))}
            </div>
            <div className="mt-8 flex gap-6 text-sm font-medium text-ink-soft">
              <Link href="/nosotros">Nosotros</Link>
              <Link href="/contacto">Contacto</Link>
              <Link href="/ayuda">Ayuda</Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
