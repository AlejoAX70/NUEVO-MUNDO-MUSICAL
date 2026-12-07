import type { Metadata } from "next";
import { MapPin, Video } from "lucide-react";
import { OrderLookup } from "@/components/sections/OrderLookup";
import { VirtualDiagnosisButton } from "@/components/sections/VirtualDiagnosisButton";
import { WorkshopOrderBuilder } from "@/components/sections/WorkshopOrderBuilder";
import { Workshop } from "@/components/sections/Workshop";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatCOP } from "@/lib/format";
import { DIAGNOSIS_ID, DIAGNOSIS_VIRTUAL_PRICE, workshopServices } from "@/lib/workshop";

export const metadata: Metadata = {
  title: "Taller de instrumentos",
  description: "Calibramos, reparamos y restauramos tu instrumento: diagnóstico, calibración, electrónica, pre-amplificación, apantallado, pintura y restauración.",
};

export default function WorkshopPage() {
  return (
    <>
      <PageHeader
        eyebrow="Taller"
        title={<>Todo el tiempo del <em className="font-medium italic text-brass-soft">mundo</em> destinado a tu instrumento <em className="font-medium italic text-brass-soft">musical</em></>}
        intro="Calibramos, reparamos y restauramos tu instrumento. Lo traes a la sede o nos lo envías desde cualquier parte, y sigues tu orden desde aquí."
      >
        <div className="mt-8">
          <Button href="#solicitud" variant="brass">
            Pide tu servicio
          </Button>
        </div>
      </PageHeader>

      <section className="bg-bone py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow="Servicios" title="Lo que hacemos en nuestro banco de trabajo" intro="Donde dice «desde», es el precio mínimo del servicio. Si el instrumento necesita algo más, te lo cotizamos antes de hacerlo." />
          {/* Diagnóstico: gratis en la sede o por videollamada */}
          <Reveal className="mt-12 rounded-3xl bg-cream p-6 sm:p-8">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
              <div>
                <span className="eyebrow">Empieza por aquí</span>
                <h3 className="mt-2 text-2xl font-semibold sm:text-3xl">Diagnóstico</h3>
                <p className="mt-3 max-w-md leading-relaxed text-ink-soft">No sabes qué le pasa: lo revisamos y te decimos qué necesita. Lo que pagues por el diagnóstico se abona a la reparación.</p>
                <div className="mt-6">
                  <VirtualDiagnosisButton />
                </div>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                <li className="rounded-2xl border border-ink/10 bg-bone p-5">
                  <MapPin className="size-5 text-brass-deep" />
                  <p className="mt-3 text-sm font-semibold">En la sede</p>
                  <p className="mt-1 font-serif text-2xl font-semibold">Gratis</p>
                  <p className="mt-2 text-xs leading-relaxed text-warmgray">Traes el instrumento y lo miramos contigo.</p>
                </li>
                <li className="rounded-2xl border border-ink/10 bg-bone p-5">
                  <Video className="size-5 text-brass-deep" />
                  <p className="mt-3 text-sm font-semibold">Virtual, por Meet</p>
                  <p className="mt-1 font-serif text-2xl font-semibold tabular-nums">{formatCOP(DIAGNOSIS_VIRTUAL_PRICE)}</p>
                  <p className="mt-2 text-xs leading-relaxed text-warmgray">Nos lo muestras por videollamada desde donde estés.</p>
                </li>
              </ul>
            </div>
          </Reveal>

          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {workshopServices
              .filter((s) => s.id !== DIAGNOSIS_ID)
              .map((s, i) => (
                <li key={s.id}>
                  <Reveal delay={(i % 2) * 0.08} className="flex h-full items-start justify-between gap-6 rounded-3xl border border-ink/10 p-6 transition-colors duration-300 hover:border-brass hover:bg-cream">
                    <div>
                      <h3 className="font-sans text-lg font-semibold tracking-normal">{s.name}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{s.text}</p>
                      {s.inPersonOnly && (
                        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-bone">
                          <MapPin className="size-3.5" /> Solo presencial
                        </p>
                      )}
                    </div>
                    <p className="shrink-0 text-right leading-tight">
                      {s.min === null ? (
                        <span className="block text-sm font-semibold text-warmgray">Se cotiza</span>
                      ) : (
                        <>
                          {s.from && <span className="block text-xs text-warmgray">Desde</span>}
                          <span className="font-serif text-xl font-semibold tabular-nums">{formatCOP(s.min)}</span>
                        </>
                      )}
                    </p>
                  </Reveal>
                </li>
              ))}
          </ul>
        </Container>
      </section>

      <Workshop />

      <section id="solicitud" className="scroll-mt-28 bg-bone py-20 lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <SectionHeading
                eyebrow="Pide el servicio"
                title="Arma tu orden de taller"
                intro="Elige el servicio, cuéntanos de tu instrumento y dinos cómo nos llega: lo traes a la sede o lo recoge una transportadora, desde cualquier ciudad de Colombia o desde otro país."
              />
              <ul className="mt-8 space-y-3 text-sm leading-relaxed text-ink-soft">
                <li className="flex gap-3">
                  <span aria-hidden className="mt-2.5 h-px w-5 shrink-0 bg-brass" />
                  Pagas aquí el precio del servicio, si ya lo tiene, y los envíos.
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
