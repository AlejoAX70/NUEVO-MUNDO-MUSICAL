"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Menu, ShoppingBag, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { InstrumentArt } from "@/components/art/InstrumentArt";
import { useCart } from "@/components/cart/CartProvider";
import { VibratingString } from "@/components/ui/VibratingString";
import { families } from "@/lib/catalog";
import { formatCOP } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { nav, site } from "@/lib/site";
import { useSound } from "@/lib/sound";
import { Logo } from "./Logo";

const NOTES = [0, 2, 4, 7, 9];

function NavLink({ href, label, index }: { href: string; label: string; index: number }) {
  const [hits, setHits] = useState(0);
  const { pluck } = useSound();
  return (
    <Link
      href={href}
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
  const { count, setOpen } = useCart();
  const { enabled, toggle } = useSound();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const noteLeft = useTransform(progress, (v) => `${v * 100}%`);

  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menu]);

  return (
    <header className="sticky top-0 z-50">
      {/* Promesas, sin cinta en movimiento */}
      <div className="bg-night text-bone/85">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-x-6 px-5 py-2 text-[0.7rem] tracking-wide sm:justify-between sm:px-8 lg:px-12">
          <span>Envío gratis desde {formatCOP(site.shipping.freeFrom)}</span>
          <span className="hidden sm:inline">Cada instrumento sale revisado de nuestro taller</span>
          <span className="hidden md:inline">Recoge en la sede sin costo</span>
        </div>
      </div>

      <div className="glass relative border-b border-ink/10">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Logo />

          <nav aria-label="Principal" className="hidden items-center gap-7 lg:flex">
            {nav.map((item, i) =>
              i === 0 ? (
                <div key={item.href} className="group relative">
                  <NavLink {...item} index={i} />
                  {/* Panel de familias */}
                  <div className="invisible absolute left-1/2 top-full w-[640px] -translate-x-1/2 translate-y-2 pt-4 opacity-0 transition-all duration-300 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    <div className="grid grid-cols-2 gap-1 rounded-3xl border border-ink/10 bg-bone p-3 shadow-lift">
                      {families.map((f) => (
                        <Link
                          key={f.id}
                          href={`/catalogo?familia=${f.id}`}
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

          <div className="flex items-center gap-1.5">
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

      <AnimatePresence>
        {menu && (
          <motion.nav
            aria-label="Menú móvil"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="glass fixed inset-x-0 bottom-0 top-[104px] z-40 overflow-y-auto px-6 py-8 lg:hidden"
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
              {families.map((f) => (
                <Link key={f.id} href={`/catalogo?familia=${f.id}`} className="flex items-center gap-2 rounded-2xl bg-cream p-2.5 text-sm font-medium text-ink">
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
