"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Foto real del producto, encima de la ilustración. El backend siempre entrega una dirección
 * de foto aunque el producto no tenga ninguna: si no carga, no se muestra nada y queda el dibujo.
 */
export function ProductPhoto({ src, alt, className = "", eager = false }: { src?: string; alt: string; className?: string; eager?: boolean }) {
  const ref = useRef<HTMLImageElement>(null);
  const [state, setState] = useState<"loading" | "ok" | "failed">("loading");

  useEffect(() => {
    // Si la imagen terminó de cargar antes de que React tomara la página, los eventos ya pasaron
    const img = ref.current;
    if (img?.complete) setState(img.naturalWidth > 0 ? "ok" : "failed");
  }, [src]);

  if (!src || state === "failed") return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onLoad={() => setState("ok")}
      onError={() => setState("failed")}
      className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${state === "ok" ? "opacity-100" : "opacity-0"} ${className}`}
    />
  );
}
