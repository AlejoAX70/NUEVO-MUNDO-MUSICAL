"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EASE, viewportOnce } from "@/lib/motion";
import { workshopSteps } from "@/lib/workshop";

/** El taller, en cuatro pasos unidos por una cuerda que se tensa al entrar. */
export function Workshop() {
  return (
    <section className="bg-cream py-20 lg:py-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Taller de instrumentos" title="Todo el tiempo del mundo para tu instrumento" intro="Calibramos, reparamos y restauramos tu instrumento: calibración, electrónica, pre-amplificación, apantallado, pintura y restauración. Lo trae quien lo compró aquí y quien no." />
          <Button href="/taller">Conocer el taller</Button>
        </div>

        <div className="relative mt-16">
          <motion.span
            aria-hidden
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={viewportOnce}
            transition={{ duration: 1.3, ease: EASE }}
            className="absolute left-0 right-0 top-6 hidden h-px origin-left bg-brass lg:block"
          />
          <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {workshopSteps.map((step, i) => (
              <motion.li
                key={step.title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportOnce}
                transition={{ duration: 0.6, delay: 0.2 + i * 0.15, ease: EASE }}
                className="relative"
              >
                <span className="relative flex size-12 items-center justify-center rounded-full bg-ink font-serif text-lg font-semibold text-brass-soft ring-8 ring-cream">{i + 1}</span>
                <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
