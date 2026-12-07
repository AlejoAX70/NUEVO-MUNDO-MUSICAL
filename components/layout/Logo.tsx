import Link from "next/link";

/** Emblema del cliente (máscara) + nombre compuesto en tipografía viva. */
export function Logo({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" aria-label="Nuevo Mundo Musical, inicio" className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className={`emblem block shrink-0 ${compact ? "size-9" : "size-11"}`} />
      <span className="flex flex-col leading-none">
        <span className={`font-serif font-black tracking-tight ${compact ? "text-base" : "text-lg sm:text-xl"}`} style={{ fontVariationSettings: '"SOFT" 100, "opsz" 144' }}>
          Nuevo Mundo
        </span>
        <span className="mt-0.5 font-serif text-[0.8rem] italic tracking-[0.18em] opacity-75">Musical</span>
      </span>
    </Link>
  );
}
