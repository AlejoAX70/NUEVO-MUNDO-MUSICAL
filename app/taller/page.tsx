import type { Metadata } from "next";
import { CalendarClock, MapPin, Video } from "lucide-react";
import { MeetBooking } from "@/components/sections/MeetBooking";
import { OrderLookup } from "@/components/sections/OrderLookup";
import { ServiceMedia } from "@/components/sections/ServiceMedia";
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
        intro="Calibramos, reparamos y restauramos tu instrumento. Empieza con una videollamada por Meet: nos lo muestras desde donde estés y te decimos qué necesita."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <VirtualDiagnosisButton variant="brass" label="Agenda tu cita por Meet" />
          <Button href="#solicitud" variant="outline-light">
            Pide tu servicio
          </Button>
        </div>
      </PageHeader>

      <MeetBooking />

      {/* Lo primero: agendar la videollamada */}
      <section className="bg-bone pt-16 lg:pt-20">
        <Container>
          <Reveal className="on-dark overflow-hidden rounded-[2rem] bg-night p-6 text-bone sm:p-10">
            <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div>
                <span className="eyebrow on-dark">Empieza por aquí</span>
                <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">Agenda tu diagnóstico por Meet</h2>
                <p className="mt-4 max-w-lg leading-relaxed text-bone/75">
                  Eliges el día y la hora, te llega el enlace y un técnico revisa el instrumento contigo por videollamada. Cuesta {formatCOP(DIAGNOSIS_VIRTUAL_PRICE)} y se abona a la reparación.
                </p>
                <div className="mt-7">
                  <VirtualDiagnosisButton variant="brass" label="Agendar por Meet" />
                </div>
                <p className="mt-5 flex items-center gap-2 text-sm text-bone/60">
                  <MapPin className="size-4 shrink-0 text-brass-soft" /> ¿Estás cerca? En la sede el diagnóstico es gratis.
                </p>
              </div>
              <ol className="space-y-3">
                {[
                  { Icon: CalendarClock, title: "Eliges fecha y hora", text: "En el formulario de abajo, con el instrumento que quieres revisar." },
                  { Icon: Video, title: "Te llega el enlace de Meet", text: "Después de pagar, al correo y al celular que dejaste." },
                  { Icon: MapPin, title: "Decides cómo sigue", text: "Te decimos qué necesita y cuánto cuesta. Lo envías o lo traes a la sede." },
                ].map(({ Icon, title, text }, n) => (
                  <li key={title} className="flex gap-4 rounded-2xl border border-bone/10 p-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-bone/10 text-brass-soft">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">
                        {n + 1}. {title}
                      </span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-bone/65">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-bone py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow="Servicios" title="Lo que hacemos en nuestro banco de trabajo" intro="Donde dice «desde», es el precio mínimo del servicio. Si el instrumento necesita algo más, te lo cotizamos antes de hacerlo." />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workshopServices
              .filter((s) => s.id !== DIAGNOSIS_ID)
              .map((s, i) => (
                <li key={s.id}>
                  <Reveal delay={(i % 3) * 0.08} className="flex h-full flex-col rounded-3xl border border-ink/10 p-4 transition-colors duration-300 hover:border-brass sm:p-5">
                    <ServiceMedia service={s} />
                    <div className="mt-5 flex flex-1 items-start justify-between gap-6 px-1">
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
                    </div>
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
