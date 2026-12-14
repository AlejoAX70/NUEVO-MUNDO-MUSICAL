import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { RichTitle, plainTitle } from "@/components/ui/RichTitle";
import type { SiteTexts } from "@/lib/cms/load";
import type { SectionKey } from "@/lib/cms/sections";

/**
 * Los cuatro temas de la página. `id` es el ancla (el pie enlaza `/ayuda#envios`, etc.) y
 * `key`, la sección del panel de donde sale el texto.
 * Textos de EJEMPLO: las políticas definitivas las define el cliente (Ley 1480 de 2011).
 */
const TOPICS = [
  { id: "envios", key: "ayuda_envios" },
  { id: "garantia", key: "ayuda_garantia" },
  { id: "cambios", key: "ayuda_cambios" },
  { id: "pagos", key: "ayuda_pagos" },
] as const satisfies readonly { id: string; key: SectionKey }[];

export function AyudaView({ texts }: { texts: SiteTexts }) {
  const c = texts.content;
  const head = c.ayuda_encabezado;
  const sections = TOPICS.map((t) => ({ ...t, title: c[t.key].heading, items: c[t.key].paragraphs.filter(Boolean) }));
  return (
    <>
      <PageHeader cms="ayuda_encabezado" eyebrow={head.eyebrow} title={<RichTitle text={head.title} />} intro={head.intro || undefined} />
      <section className="bg-bone py-16 lg:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[220px_1fr]">
            <nav aria-label="En esta página" className="lg:sticky lg:top-32 lg:self-start">
              <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="block rounded-full border border-ink/15 px-4 py-2 text-sm font-medium hover:border-ink lg:border-0 lg:px-0 lg:hover:text-brass-deep">
                      {plainTitle(s.title)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="max-w-2xl space-y-16">
              {sections.map((s) => (
                <section key={s.id} id={s.id} data-cms={s.key}>
                  <h2 className="text-3xl font-semibold">{plainTitle(s.title)}</h2>
                  <ul className="mt-6 space-y-4 text-lg leading-relaxed text-ink-soft">
                    {s.items.map((t, i) => (
                      <li key={i} className="flex gap-4">
                        <span aria-hidden className="mt-3 h-px w-5 shrink-0 bg-brass" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
