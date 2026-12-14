"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCatalog } from "@/components/CatalogProvider";
import { trackBanner } from "@/lib/banner-events";
import { EASE } from "@/lib/motion";

const SHOW_DELAY_MS = 2500;
const seenKey = (id: string) => `nmm_banner_seen_${id}`;

/**
 * Ventana emergente del panel (Banners → «Ventana emergente»): la foto promocional aparece una
 * sola vez por banner en cada navegador. La foto y el botón llevan al producto o a la familia
 * que el panel enlazó. No se abre encima del carrito, del buscador ni del pago.
 */
export function PromoModal() {
  const { banners } = useCatalog();
  const banner = banners.modal;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const id = banner?.id;

  useEffect(() => {
    if (!id) return;
    let seen = false;
    try {
      seen = localStorage.getItem(seenKey(id)) === "1";
    } catch {
      seen = false;
    }
    if (seen) return;
    const t = window.setTimeout(() => {
      // Nunca tapa a quien ya está en el carrito, buscando, agendando o pagando
      if (document.querySelector('[role="dialog"]') || window.location.pathname.startsWith("/checkout")) return;
      returnFocus.current = document.activeElement as HTMLElement | null;
      setOpen(true);
      trackBanner(id, "view");
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [id]);

  const close = () => {
    setOpen(false);
    window.setTimeout(() => returnFocus.current?.focus?.(), 0);
    try {
      if (id) localStorage.setItem(seenKey(id), "1");
    } catch {
      /* sin almacenamiento: volverá a mostrarse en la próxima visita */
    }
  };

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = dialogRef.current.querySelectorAll<HTMLElement>("button, a[href]");
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!banner || broken) return null;

  const act = () => {
    trackBanner(banner.id, "click");
    close();
    router.push(banner.href);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-center justify-center p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <button type="button" aria-label="Cerrar la promoción" onClick={close} className="absolute inset-0 cursor-default bg-night/60" />
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={banner.alt}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-bone shadow-lift"
          >
            <button ref={closeRef} type="button" onClick={close} aria-label="Cerrar" className="absolute right-3 top-3 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full bg-bone/90 text-ink shadow-soft hover:bg-bone">
              <X className="size-5" aria-hidden />
            </button>
            <button type="button" onClick={act} className="block w-full cursor-pointer" aria-label={`${banner.alt}. Ver ${banner.target}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={banner.imageUrl} alt={banner.alt} onError={() => setBroken(true)} className="h-auto max-h-[68vh] w-full object-cover" />
            </button>
            <div className="flex items-center justify-between gap-3 p-4">
              <button type="button" onClick={close} className="min-h-11 cursor-pointer px-2 text-sm text-ink-soft underline-offset-4 hover:underline">
                Ahora no
              </button>
              <button type="button" onClick={act} className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-bone hover:bg-brass-deep">
                Ver {banner.target.length > 24 ? "la promoción" : banner.target}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
