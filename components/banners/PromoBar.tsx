"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useCatalog } from "@/components/CatalogProvider";
import { trackBanner } from "@/lib/banner-events";

const ROTATE_MS = 6000;

/**
 * Barra de aviso del panel (Banners → «Barra de aviso»). Ocupa la franja negra de arriba en lugar
 * de las promesas fijas, con el mismo alto, así el menú no se mueve. Si hay varias, se turnan.
 * Devuelve `null` cuando el panel no tiene ninguna encendida.
 */
export function PromoBar() {
  const { banners } = useCatalog();
  const bars = banners.bar;
  const [index, setIndex] = useState(0);
  const current = bars.length ? bars[index % bars.length] : undefined;

  useEffect(() => {
    if (bars.length < 2) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % bars.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [bars.length]);

  useEffect(() => {
    if (current) trackBanner(current.id, "view");
  }, [current]);

  if (!current) return null;
  return (
    <Link
      href={current.href}
      onClick={() => trackBanner(current.id, "click")}
      aria-label={`${current.message}. Ver ${current.target}`}
      className="group mx-auto flex max-w-7xl items-center justify-center gap-2 px-5 py-2 text-center text-[0.75rem] font-medium tracking-wide text-bone sm:px-8 lg:px-12"
    >
      <span className="truncate">{current.message}</span>
      <ArrowRight className="size-3.5 shrink-0 text-brass-soft transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
