"use client";

import { motion } from "framer-motion";
import { useSiteContent } from "@/components/SiteContentProvider";
import { EASE, viewportOnce } from "@/lib/motion";

/** Altura de cada nota sobre el pentagrama (0 = línea de arriba, 4 = la de abajo) */
const PITCH = [3.5, 2, 2.5, 1, 0.5];
const LINE_GAP = 18;

/** La historia como partitura: el pentagrama se dibuja y cada hito es una nota. */
export function ScoreTimeline() {
  const milestones = useSiteContent().c.nosotros_historia.items;
  const n = milestones.length;
  return (
    <div>
      <div className="relative hidden h-[150px] lg:block" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.span
            key={i}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={viewportOnce}
            transition={{ duration: 1.4, delay: i * 0.08, ease: EASE }}
            className="absolute inset-x-0 h-px origin-left bg-ink/25"
            style={{ top: 40 + i * LINE_GAP }}
          />
        ))}
        <motion.span
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="absolute left-0 top-3 font-serif text-[6.5rem] leading-none text-ink"
        >
          𝄞
        </motion.span>
        {milestones.map((m, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: -30, scale: 0.4 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={viewportOnce}
            transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.9 + i * 0.22 }}
            className="absolute"
            style={{ left: `${((i + 0.5) / n) * 100}%`, top: 40 + PITCH[i % PITCH.length] * LINE_GAP - 8 }}
          >
            <span className="block h-4 w-[22px] -rotate-[20deg] rounded-[50%] bg-brass-deep" />
            <span className="absolute bottom-2 right-0 h-12 w-0.5 bg-brass-deep" />
          </motion.span>
        ))}
      </div>

      <ol className="grid gap-8 border-l border-ink/15 pl-6 lg:grid-cols-5 lg:gap-6 lg:border-0 lg:pl-0">
        {milestones.map((m, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.6, delay: 0.2 + i * 0.12, ease: EASE }}
            className="relative lg:px-3 lg:text-center"
          >
            <span aria-hidden className="absolute -left-[31px] top-1.5 size-2.5 rounded-full bg-brass-deep lg:hidden" />
            <span className="font-serif text-3xl font-black text-brass-deep">{m.año}</span>
            <h3 className="mt-2 font-sans text-base font-semibold tracking-normal">{m.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{m.text}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
