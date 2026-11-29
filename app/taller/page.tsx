import type { Metadata } from "next";
import { Clock } from "lucide-react";
import { OrderLookup } from "@/components/sections/OrderLookup";
import { WorkshopOrderBuilder } from "@/components/sections/WorkshopOrderBuilder";
import { Workshop } from "@/components/sections/Workshop";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatCOP } from "@/lib/format";
import { workshopServices } from "@/lib/workshop";

export const metadata: Metadata = {
  title: "Taller de instrumentos",
  description: "Calibración, reparación y mantenimiento de guitarras, bajos, vientos, violines y acordeones.",
};

export default function WorkshopPage() {
  return (
    <>
      <PageHeader
        eyebrow="Taller"
        title={<>Que vuelva a sonar <em className="font-medium italic text-brass-soft">como debe</em></>}
        intro="Calibramos, reparamos y mantenemos instrumentos de cuerda, viento y fuelle. Lo traes a la sede o nos lo envías desde cualquier parte, y sigues tu orden desde aquí."
      >
        <div className="mt-8">
          <Button href="#solicitud" variant="brass">
            Pedir un servicio
          </Button>
        </div>
      </PageHeader>

      <section className="bg-bone py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow="Servicios" title="Lo que hacemos en el banco" intro="El precio es el mínimo de cada servicio. Si el instrumento necesita algo más, te lo cotizamos antes de hacerlo." />
          <ul className="mt-12 grid gap-4 md:grid-cols-2">
            {workshopServices.map((s, i) => (
              <li key={s.name}>
                <Reveal delay={(i % 2) * 0.08} className="flex h-full items-start justify-between gap-6 rounded-3xl border border-ink/10 p-6 transition-colors duration-300 hover:border-brass hover:bg-cream">
                  <div>
                    <h3 className="font-sans text-lg font-semibold tracking-normal">{s.name}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{s.text}</p>
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-warmgray">
                      <Clock className="size-3.5" /> {s.time}
                    </p>
                  </div>
                  <p className="shrink-0 text-right leading-tight">
                    <span className="block text-xs text-warmgray">Desde</span>
                    <span className="font-serif text-xl font-semibold tabular-nums">{formatCOP(s.min)}</span>
                  </p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Workshop />

      <section id="solicitud" className="bg-bone py-20 lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <SectionHeading
                eyebrow="Pide el servicio"
                title="Arma tu orden de taller"
                intro="Elige el servicio, cuéntanos del instrumento y dinos cómo nos llega: lo traes a la sede o lo recoge una transportadora, desde cualquier ciudad de Colombia o desde otro país."
              />
              <ul className="mt-8 space-y-3 text-sm leading-relaxed text-ink-soft">
                <li className="flex gap-3">
                  <span aria-hidden className="mt-2.5 h-px w-5 shrink-0 bg-brass" />
                  Pagas aquí el precio mínimo del servicio y los envíos.
                </li>
                <li className="flex gap-3">
                  <span aria-hidden className="mt-2.5 h-px w-5 shrink-0 bg-brass" />
                  Si necesita algo más, te llega una cotización a la orden. Nada se hace sin que la aceptes.
                </li>
                <li className="flex gap-3">
                  <span aria-hidden className="mt-2.5 h-px w-5 shrink-0 bg-brass" />
                  Todo queda en el historial: pagos, cotizaciones, guías y el precio final.
                </li>
              </ul>
            </div>
            <Reveal delay={0.1}>
              <WorkshopOrderBuilder />
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="on-dark bg-night py-16 text-bone">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-8">
            <div>
              <span className="eyebrow on-dark">¿Ya tienes una orden?</span>
              <h2 className="mt-2 text-3xl font-semibold">Mira cómo va tu instrumento</h2>
            </div>
            <OrderLookup />
          </div>
        </Container>
      </section>
    </>
  );
}
