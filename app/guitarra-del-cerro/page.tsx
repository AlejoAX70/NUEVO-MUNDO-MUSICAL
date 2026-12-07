import type { Metadata } from "next";
import { InstrumentArt, SoundRings } from "@/components/art/InstrumentArt";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { VibratingString } from "@/components/ui/VibratingString";

export const metadata: Metadata = {
  title: "Guitarra del Cerro",
  description: "Guitarra del Cerro: la línea propia de guitarras de Nuevo Mundo Musical. Muy pronto.",
};

/** Línea propia del cliente. Contenido POR DEFINIR: por ahora solo anuncia la línea. */
export default function GuitarraDelCerroPage() {
  return (
    <section className="on-dark relative overflow-hidden bg-night py-20 text-bone lg:py-28">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-0 size-[520px] rounded-full bg-brass/15 blur-[120px]" />
      <Container className="relative">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <span className="eyebrow on-dark">Nuestra línea propia · Muy pronto</span>
            <h1 className="mt-4 text-5xl leading-[1.02] font-black sm:text-6xl lg:text-7xl">
              Guitarra <em className="font-medium italic text-brass-soft">del Cerro</em>
            </h1>
            <VibratingString className="mt-6 w-32 text-brass" />
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-bone/70">
              La guitarra de Nuevo Mundo Musical. Estamos afinando los últimos detalles para presentarla aquí: modelos, maderas y precios.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button href="/contacto" variant="brass">
                Avísame cuando salga
              </Button>
              <Button href="/catalogo?familia=cuerdas" variant="outline-light">
                Ver guitarras disponibles
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.15} className="relative mx-auto flex aspect-square w-full max-w-md items-center justify-center">
            <SoundRings className="absolute inset-0 animate-vinyl text-bone/10 [animation-duration:90s]" />
            <span aria-hidden className="absolute inset-[14%] rounded-full bg-brass shadow-glow" />
            <InstrumentArt art="acustica" className="relative size-[78%] -rotate-12 text-night" />
            <span className="absolute bottom-[8%] right-[4%] rotate-6 rounded-full border-2 border-night bg-bone px-4 py-2 font-serif text-sm font-black uppercase tracking-tight text-ink">Próximamente</span>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
