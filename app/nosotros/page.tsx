import type { Metadata } from "next";
import { Promises } from "@/components/sections/Promises";
import { ScoreTimeline } from "@/components/sections/ScoreTimeline";
import { StoreSection } from "@/components/sections/StoreSection";
import { Vinyl } from "@/components/sections/Story";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { site } from "@/lib/site";
import { values } from "@/lib/story";

export const metadata: Metadata = {
  title: "Nosotros",
  description: `La historia de ${site.name}: una tienda de instrumentos con taller propio desde ${site.foundedYear}.`,
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Nosotros"
        title={<>Una tienda de músicos, <em className="font-medium italic text-brass-soft">para músicos</em></>}
        intro={`Desde ${site.foundedYear} vendemos, calibramos y reparamos instrumentos. Esto es lo que hemos aprendido en el camino.`}
      />

      <section className="overflow-hidden bg-bone py-20 lg:py-28">
        <Container>
          <div className="grid items-center gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <Reveal className="mx-auto w-full max-w-sm">
              <Vinyl />
            </Reveal>
            <Reveal delay={0.1} className="space-y-5 text-lg leading-relaxed text-ink-soft">
              <h2 className="text-3xl font-semibold text-ink sm:text-4xl">Empezó con seis guitarras</h2>
              <p>
                El primer local tenía un mostrador, seis guitarras colgadas y un banco de trabajo al fondo. En ese banco se cambiaban cuerdas y se enderezaban mástiles mientras el cliente esperaba con un tinto.
              </p>
              <p>
                El banco creció hasta volverse taller y el mostrador, la tienda a la que hoy vuelven los hijos de nuestros primeros clientes. Lo que no cambió es la costumbre: preguntar qué quieres tocar antes de mostrarte nada, y no entregar un instrumento sin haberlo revisado.
              </p>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="staff-bg bg-cream py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow="Nuestra partitura" title="Cinco compases de historia" align="center" />
          <div className="mt-14">
            <ScoreTimeline />
          </div>
        </Container>
      </section>

      <section className="bg-bone py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow="Cómo trabajamos" title="Tres cosas que no negociamos" />
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {values.map((v, i) => (
              <li key={v.title}>
                <Reveal delay={i * 0.1} className="h-full rounded-3xl border border-ink/10 p-7">
                  <span className="font-serif text-5xl font-black text-brass/40">{i + 1}</span>
                  <h3 className="mt-4 text-xl font-semibold">{v.title}</h3>
                  <p className="mt-3 leading-relaxed text-ink-soft">{v.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Promises />
      <StoreSection />
    </>
  );
}
