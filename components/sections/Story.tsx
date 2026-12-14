"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RichTitle } from "@/components/ui/RichTitle";
import { useSiteContent } from "@/components/SiteContentProvider";

/** Disco de vinilo con el emblema en la etiqueta y texto que gira alrededor. */
export function Vinyl({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const { historia } = useSiteContent().c;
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
            <textPath href="#vinyl-text">{historia.texto_del_disco}</textPath>
          </text>
          <circle cx="100" cy="100" r="6" fill="var(--color-night)" />
        </svg>
      </motion.div>
      <span aria-hidden className="emblem absolute inset-[39%] text-night" />
    </div>
  );
}

export function Story() {
  const { historia } = useSiteContent().c;
  return (
    <section data-cms="historia" className="overflow-hidden bg-bone py-20 lg:py-28">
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
              eyebrow={historia.eyebrow}
              title={<RichTitle text={historia.title} />}
              intro={historia.intro}
            />
            <div className="mt-8">
              <Button href="/nosotros" variant="outline">
                {historia.cta_label}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
