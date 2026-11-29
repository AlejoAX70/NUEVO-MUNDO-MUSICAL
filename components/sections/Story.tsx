"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { site } from "@/lib/site";

/** Disco de vinilo con el emblema en la etiqueta y texto que gira alrededor. */
export function Vinyl({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className={`relative aspect-square ${className}`}>
      <motion.div
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 rounded-full bg-[repeating-radial-gradient(circle,#1e1a15_0_2px,#0c0a08_2px_5px)] shadow-lift ring-1 ring-white/10"
      >
        <span aria-hidden className="absolute inset-0 rounded-full bg-[conic-gradient(from_20deg,transparent_0_12%,rgb(255_255_255/0.09)_16%,transparent_22%_62%,rgb(255_255_255/0.07)_66%,transparent_72%)]" />
        <svg viewBox="0 0 200 200" className="absolute inset-[27%]" aria-hidden>
          <circle cx="100" cy="100" r="100" fill="var(--color-brass)" />
          <defs>
            <path id="vinyl-text" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0" />
          </defs>
          <text fontSize="13.5" fontWeight="600" letterSpacing="4.2" fill="var(--color-night)" className="font-sans uppercase">
            <textPath href="#vinyl-text">Nuevo Mundo Musical · Desde {site.foundedYear} · Instrumentos y taller ·</textPath>
          </text>
          <circle cx="100" cy="100" r="6" fill="var(--color-night)" />
        </svg>
      </motion.div>
      <span aria-hidden className="emblem absolute inset-[39%] text-night" />
    </div>
  );
}

export function Story() {
  return (
    <section className="overflow-hidden bg-bone py-20 lg:py-28">
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <motion.div
            initial={{ opacity: 0, x: -60, rotate: -20 }}
            whileInView={{ opacity: 1, x: 0, rotate: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-md"
          >
            <Vinyl />
          </motion.div>
          <div>
            <SectionHeading
              eyebrow="Nuestra historia"
              title={`Tocando desde ${site.foundedYear}`}
              intro="Empezamos con un mostrador, seis guitarras y un banco de trabajo al fondo. El banco creció hasta volverse taller y el mostrador, la tienda a la que vuelven los hijos de nuestros primeros clientes."
            />
            <div className="mt-8">
              <Button href="/nosotros" variant="outline">
                Leer la historia completa
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
