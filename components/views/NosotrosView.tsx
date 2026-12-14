import { Promises } from "@/components/sections/Promises";
import { ScoreTimeline } from "@/components/sections/ScoreTimeline";
import { StoreSection } from "@/components/sections/StoreSection";
import { Vinyl } from "@/components/sections/Story";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { RichTitle } from "@/components/ui/RichTitle";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { SiteTexts } from "@/lib/cms/load";

export function NosotrosView({ texts }: { texts: SiteTexts }) {
  const { content: c, contact } = texts;
  const { nosotros_encabezado: head, nosotros_origen: origin, nosotros_historia: timeline, nosotros_valores: values } = c;
  return (
    <>
      <PageHeader cms="nosotros_encabezado" eyebrow={head.eyebrow} title={<RichTitle text={head.title} />} intro={head.intro || undefined} />

      <section data-cms="nosotros_origen" className="overflow-hidden bg-bone py-20 lg:py-28">
        <Container>
          <div className="grid items-center gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <Reveal className="mx-auto w-full max-w-sm">
              <Vinyl />
            </Reveal>
            <Reveal delay={0.1} className="space-y-5 text-lg leading-relaxed text-ink-soft">
              <h2 className="text-3xl font-semibold text-ink sm:text-4xl">
                <RichTitle text={origin.heading} accentClassName="font-medium italic text-brass-deep" />
              </h2>
              {origin.paragraphs.filter(Boolean).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </Reveal>
          </div>
        </Container>
      </section>

      <section data-cms="nosotros_historia" className="staff-bg bg-cream py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow={timeline.eyebrow} title={<RichTitle text={timeline.title} />} align="center" />
          <div className="mt-14">
            <ScoreTimeline />
          </div>
        </Container>
      </section>

      <section data-cms="nosotros_valores" className="bg-bone py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow={values.eyebrow} title={<RichTitle text={values.title} />} />
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {values.items.map((v, i) => (
              <li key={i}>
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

      <Promises c={c} />
      <StoreSection c={c} contact={contact} />
    </>
  );
}
