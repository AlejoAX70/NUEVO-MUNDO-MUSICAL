import type { ReactNode } from "react";
import { SoundRings } from "@/components/art/InstrumentArt";
import { Container } from "./Container";
import { Reveal } from "./Reveal";
import { VibratingString } from "./VibratingString";

/** `cms`: sección del panel de donde salen los textos (la marca para el editor visual). */
export function PageHeader({ eyebrow, title, intro, children, cms }: { eyebrow: string; title: ReactNode; intro?: string; children?: ReactNode; cms?: string }) {
  return (
    <section data-cms={cms} className="on-dark relative overflow-hidden bg-night py-16 text-bone lg:py-24">
      <SoundRings className="pointer-events-none absolute -right-32 top-1/2 size-[560px] -translate-y-1/2 text-brass/20" />
      <Container className="relative">
        <Reveal className="max-w-3xl">
          <span className="eyebrow on-dark">{eyebrow}</span>
          <h1 className="mt-4 text-4xl leading-[1.04] font-black sm:text-5xl lg:text-6xl">{title}</h1>
          <VibratingString className="mt-6 w-32 text-brass" />
          {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-bone/70">{intro}</p>}
          {children}
        </Reveal>
      </Container>
    </section>
  );
}
