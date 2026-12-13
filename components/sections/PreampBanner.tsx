import Image from "next/image";
import { Mic } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatCOP } from "@/lib/format";
import { PREAMP_SERVICE_ID, preampMics } from "@/lib/workshop";

/**
 * Franja de pre-amplificación en el catálogo de instrumentos de cuerda: la frase del cliente,
 * el precio «desde» (el del micrófono más económico) y los micrófonos disponibles.
 * Cada micrófono tiene un recuadro cuadrado fijo para su foto: con o sin foto ocupa lo mismo.
 */
export function PreampBanner() {
  const from = Math.min(...preampMics.map((m) => m.price));
  return (
    <aside aria-labelledby="preamp-title" className="mt-16 grid gap-8 rounded-3xl bg-night p-7 text-bone sm:p-10 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-12">
      <div>
        <span className="eyebrow on-dark">Taller · Pre-amplificación</span>
        <h2 id="preamp-title" className="mt-3 text-2xl font-semibold leading-snug sm:text-3xl">
          Convierte tu instrumento acústico en electroacústico y hazte escuchar
        </h2>
        <p className="mt-5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="text-sm text-bone/70">Desde</span>
          <span className="font-serif text-3xl font-semibold text-brass-soft">{formatCOP(from)}</span>
        </p>
        <p className="mt-1.5 text-sm text-bone/70">El precio va según el micrófono disponible.</p>
        <Button href={`/taller?servicio=${PREAMP_SERVICE_ID}#solicitud`} variant="brass" className="mt-7">
          Pide tu servicio
        </Button>
      </div>

      <ul className="grid grid-cols-3 gap-3 sm:gap-4">
        {preampMics.map((m) => (
          <li key={m.id} className="flex min-w-0 flex-col">
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-bone/10">
              {m.photo ? (
                <Image src={m.photo} alt={m.name} fill sizes="(min-width: 1024px) 180px, 30vw" className="object-cover" />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-1.5 border border-dashed border-bone/25 text-bone/45" style={{ borderRadius: "inherit" }}>
                  <Mic className="size-6" aria-hidden />
                  <span className="text-[11px]">Foto</span>
                </div>
              )}
            </div>
            <p className="mt-3 text-sm font-semibold leading-tight">{m.name}</p>
            <p className="mt-1 hidden text-xs leading-snug text-bone/60 sm:block">{m.text}</p>
            <p className="mt-auto pt-1.5 text-sm text-brass-soft">{formatCOP(m.price)}</p>
          </li>
        ))}
      </ul>
    </aside>
  );
}
