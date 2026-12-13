"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const INTERVAL_MS = 4000;

/**
 * Carrusel de fotos del producto (hasta tres, las que el panel tenga cargadas), encima de la
 * ilustración. El backend entrega siempre las tres direcciones aunque no exista la foto: aquí se
 * prueba cada una y solo quedan las que cargan. Sin ninguna no se muestra nada y queda el dibujo.
 * Pasan solas cada 4 s; se detienen con el cursor encima, al tocar los controles un momento y
 * con la pestaña oculta.
 */
export function ProductGallery({ photos, alt }: { photos?: string[]; alt: string }) {
  const key = (photos ?? []).join("|");
  const [loaded, setLoaded] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    let alive = true;
    const list = key ? key.split("|") : [];
    const ok = new Array<boolean>(list.length).fill(false);
    setLoaded([]);
    setIndex(0);
    list.forEach((src, i) => {
      const img = new window.Image();
      img.onload = () => {
        if (!alive || img.naturalWidth === 0) return;
        ok[i] = true;
        // Se conserva el orden del panel (primera, segunda, tercera) aunque carguen en otro orden
        setLoaded(list.filter((_, j) => ok[j]));
      };
      img.src = src;
    });
    return () => {
      alive = false;
    };
  }, [key]);

  const count = loaded.length;
  const current = count ? index % count : 0;

  useEffect(() => {
    if (count < 2 || paused) return;
    // Depende de `index`: al cambiar de foto a mano la cuenta de 4 s empieza de nuevo
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [count, paused, index]);

  if (!count) return null;

  const go = (step: number) => setIndex((i) => (((i % count) + step) % count + count) % count);

  return (
    <div
      role={count > 1 ? "group" : undefined}
      aria-roledescription={count > 1 ? "carrusel" : undefined}
      aria-label={count > 1 ? `Fotos de ${alt}` : undefined}
      data-gallery-count={count}
      data-gallery-index={current}
      className="group/gallery absolute inset-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      {loaded.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          src={src}
          alt={i === current ? (count > 1 ? `${alt}, foto ${i + 1} de ${count}` : alt) : ""}
          aria-hidden={i !== current}
          decoding="async"
          className={`absolute inset-0 size-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${i === current ? "opacity-100" : "opacity-0"}`}
        />
      ))}

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Foto anterior"
            className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-bone/90 text-ink shadow-soft transition-opacity hover:bg-bone focus-visible:opacity-100 md:opacity-0 md:group-hover/gallery:opacity-100"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Foto siguiente"
            className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-bone/90 text-ink shadow-soft transition-opacity hover:bg-bone focus-visible:opacity-100 md:opacity-0 md:group-hover/gallery:opacity-100"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
            {loaded.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Ver foto ${i + 1} de ${count}`}
                aria-current={i === current}
                className="grid size-6 place-items-center"
              >
                <span className={`block h-1.5 rounded-full shadow-soft transition-all duration-300 ${i === current ? "w-5 bg-ink" : "w-1.5 bg-bone ring-1 ring-ink/30"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
