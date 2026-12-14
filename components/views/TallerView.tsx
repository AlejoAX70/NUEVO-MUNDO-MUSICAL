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
import { RichTitle } from "@/components/ui/RichTitle";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { SiteTexts } from "@/lib/cms/load";
import { workshopServicesWithTexts } from "@/lib/cms/workshop-texts";
import { formatCOP } from "@/lib/format";
import { DIAGNOSIS_ID } from "@/lib/workshop";

/** Iconos de los tres pasos de la cita por Meet, en su orden. */
const MEET_ICONS = [CalendarClock, Video, MapPin];

export function TallerView({ texts }: { texts: SiteTexts }) {
  const c = texts.content;
  const { taller_encabezado: head, taller_meet: meet, taller_servicios: services, taller_orden: order, taller_seguimiento: tracking } = c;
  return (
    <>
      <PageHeader cms="taller_encabezado" eyebrow={head.eyebrow} title={<RichTitle text={head.title} />} intro={head.description || undefined}>
        <div className="mt-8 flex flex-wrap gap-3">
          <VirtualDiagnosisButton variant="brass" label={head.primary_btn_label} />
          <Button href="#solicitud" variant="outline-light">
            {head.secondary_btn_label}
          </Button>
        </div>
      </PageHeader>

      <MeetBooking />

      {/* Lo primero: agendar la videollamada */}
      <section data-cms="taller_meet" className="bg-bone pt-16 lg:pt-20">
        <Container>
          <Reveal className="on-dark overflow-hidden rounded-[2rem] bg-night p-6 text-bone sm:p-10">
            <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div>
                <span className="eyebrow on-dark">{meet.eyebrow}</span>
                <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">
                  <RichTitle text={meet.title} />
                </h2>
                <p className="mt-4 max-w-lg leading-relaxed text-bone/75">{meet.description}</p>
                <div className="mt-7">
                  <VirtualDiagnosisButton variant="brass" label={meet.primary_btn_label} />
                </div>
                {meet.nota && (
                  <p className="mt-5 flex items-center gap-2 text-sm text-bone/60">
                    <MapPin className="size-4 shrink-0 text-brass-soft" /> {meet.nota}
                  </p>
                )}
              </div>
              <ol className="space-y-3">
                {meet.items.map(({ title, text }, n) => {
                  const Icon = MEET_ICONS[n % MEET_ICONS.length];
                  return (
                    <li key={n} className="flex gap-4 rounded-2xl border border-bone/10 p-4">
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
                  );
                })}
              </ol>
            </div>
          </Reveal>
        </Container>
      </section>

      <section data-cms="taller_servicios" className="bg-bone py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow={services.eyebrow} title={<RichTitle text={services.title} />} intro={services.intro || undefined} />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workshopServicesWithTexts(c)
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
            <div data-cms="taller_orden" className="lg:sticky lg:top-32 lg:self-start">
              <SectionHeading eyebrow={order.eyebrow} title={<RichTitle text={order.title} />} intro={order.intro || undefined} />
              <ul className="mt-8 space-y-3 text-sm leading-relaxed text-ink-soft">
                {order.puntos.filter(Boolean).map((text, i) => (
                  <li key={i} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 h-px w-5 shrink-0 bg-brass" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <Reveal delay={0.1}>
              <WorkshopOrderBuilder />
            </Reveal>
          </div>
        </Container>
      </section>

      <section data-cms="taller_seguimiento" className="on-dark bg-night py-16 text-bone">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-8">
            <div>
              <span className="eyebrow on-dark">{tracking.eyebrow}</span>
              <h2 className="mt-2 text-3xl font-semibold">
                <RichTitle text={tracking.title} />
              </h2>
            </div>
            <OrderLookup />
          </div>
        </Container>
      </section>
    </>
  );
}
