"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { InstrumentArt } from "@/components/art/InstrumentArt";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RichTitle } from "@/components/ui/RichTitle";
import { useCatalog } from "@/components/CatalogProvider";
import { useSiteContent } from "@/components/SiteContentProvider";
import { EASE, viewportOnce } from "@/lib/motion";
import { useSound } from "@/lib/sound";

/** Do mayor desde Do: una nota por tecla */
const SCALE = [3, 5, 7, 8, 10, 12];
/** Teclas negras: después de Do, Re, Fa y Sol */
const BLACK_AFTER = [0, 1, 3, 4];

/** Las familias de instrumentos como un teclado: cada tecla baja al tocarla. */
export function KeysNav() {
  const { families } = useCatalog();
  const { pluck } = useSound();
  const { familias } = useSiteContent().c;
  return (
    <section id="familias" data-cms="familias" className="relative bg-bone py-20 lg:py-28">
      <Container>
        <div>
          <SectionHeading eyebrow={familias.eyebrow} title={<RichTitle text={familias.title} />} intro={familias.intro} />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.8, ease: EASE }}
          className="relative mt-12 rounded-[2rem] bg-ink p-2.5 pt-9 shadow-lift sm:p-3 sm:pt-10"
        >
          <span aria-hidden className="absolute left-6 top-3.5 text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-brass-soft/80">
            Nuevo Mundo Musical
          </span>
          <span aria-hidden className="absolute right-6 top-4 size-2 rounded-full bg-brass shadow-glow" />

          <ul className="relative grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-6">
            {families.map((f, i) => (
              <motion.li
                key={f.id}
                initial={{ opacity: 0, y: -18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportOnce}
                transition={{ duration: 0.5, delay: 0.15 + i * 0.06, ease: EASE }}
              >
                <Link
                  href={`/catalogo?familia=${f.id}`}
                  onPointerEnter={(e) => e.pointerType === "mouse" && pluck(SCALE[i])}
                  onPointerDown={(e) => e.pointerType !== "mouse" && pluck(SCALE[i])}
                  className="group flex h-full min-h-44 flex-col items-center justify-between rounded-b-2xl rounded-t-md bg-bone px-2 pb-5 pt-6 text-center shadow-[inset_0_-10px_0_0_var(--color-sand),0_6px_0_0_rgb(0_0_0/0.35)] transition-all duration-150 ease-out hover:translate-y-1.5 hover:bg-cream hover:shadow-[inset_0_-4px_0_0_var(--color-sand),0_1px_0_0_rgb(0_0_0/0.35)] active:translate-y-2 lg:min-h-72 lg:pt-28"
                >
                  <InstrumentArt art={f.art} className="size-20 text-ink transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 lg:size-24" />
                  <span className="mt-4 text-sm font-semibold leading-tight text-ink">{f.short}</span>
                </Link>
              </motion.li>
            ))}
            {/* Teclas negras (decorativas) */}
            {BLACK_AFTER.map((i) => (
              <li key={`b${i}`} aria-hidden className="pointer-events-none absolute top-0 hidden h-24 w-[6.5%] -translate-x-1/2 rounded-b-lg bg-night shadow-[0_5px_0_0_rgb(0_0_0/0.5)] lg:block" style={{ left: `${((i + 1) / 6) * 100}%` }} />
            ))}
          </ul>
        </motion.div>
      </Container>
    </section>
  );
}
