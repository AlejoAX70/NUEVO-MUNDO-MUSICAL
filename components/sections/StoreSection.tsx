import { Clock, MapPin, MessageCircle, Navigation } from "lucide-react";
import { SoundRings } from "@/components/art/InstrumentArt";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RichTitle } from "@/components/ui/RichTitle";
import { waLink, type SiteContact } from "@/lib/cms/contact";
import type { SiteContent } from "@/lib/cms/sections";

export function StoreSection({ c, contact }: { c: SiteContent; contact: SiteContact }) {
  const { sede } = c;
  return (
    <section id="sede" data-cms="sede" className="on-dark relative overflow-hidden bg-ink py-20 text-bone lg:py-28">
      <SoundRings className="pointer-events-none absolute -left-40 top-1/2 size-[640px] -translate-y-1/2 text-bone/[0.05]" />
      <Container className="relative">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading dark eyebrow={sede.eyebrow} title={<RichTitle text={sede.title} />} intro={sede.intro} />
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={contact.mapsUrl} external variant="brass">
                <Navigation className="size-4" /> {sede.primary_btn_label}
              </Button>
              <Button href={waLink(contact.whatsapp, "Hola, quiero pasar por la sede a probar un instrumento.")} external variant="outline-light">
                <MessageCircle className="size-4" /> {sede.secondary_btn_label}
              </Button>
            </div>
          </div>
          <Reveal delay={0.15} className="rounded-3xl border border-bone/10 bg-night p-7 sm:p-9">
            <h3 className="text-2xl font-semibold">{sede.nombre_de_la_sede}</h3>
            <p className="mt-4 flex gap-3 text-bone/75">
              <MapPin className="mt-0.5 size-5 shrink-0 text-brass-soft" />
              <span>
                {contact.address}
                {contact.city && (
                  <>
                    <br />
                    {contact.city}
                  </>
                )}
              </span>
            </p>
            <div className="mt-6 flex gap-3">
              <Clock className="mt-0.5 size-5 shrink-0 text-brass-soft" />
              <ul className="flex-1 space-y-2 text-sm">
                {sede.horario.map((h, i) => (
                  <li key={i} className="flex justify-between gap-6 border-b border-bone/10 pb-2">
                    <span>{h.días}</span>
                    <span className="text-bone/60">{h.horas}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
