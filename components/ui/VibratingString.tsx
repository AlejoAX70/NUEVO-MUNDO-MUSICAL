"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef } from "react";

/**
 * Una cuerda: línea que vibra y se va apagando, como al pulsarla.
 * Vibra al entrar en pantalla, cuando el cursor la toca y cada vez que cambia `trigger`.
 */
export function VibratingString({
  className = "",
  pluckOnView = true,
  trigger = 0,
}: {
  className?: string;
  pluckOnView?: boolean;
  trigger?: number;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduce = useReducedMotion();
  const amp = useMotionValue(0);
  const d = useTransform(amp, (a) => `M0 8 Q 50 ${8 + a} 100 8`);

  const pluck = useCallback(() => {
    if (reduce) return;
    // Oscilación amortiguada: cada rebote es más pequeño que el anterior
    animate(amp, [7, -6, 5, -4, 3, -2, 1.2, -0.6, 0], { duration: 0.9, ease: "easeOut" });
  }, [amp, reduce]);

  useEffect(() => {
    if (inView && pluckOnView) pluck();
  }, [inView, pluckOnView, pluck]);

  useEffect(() => {
    if (trigger > 0) pluck();
  }, [trigger, pluck]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 100 16"
      preserveAspectRatio="none"
      aria-hidden
      onPointerEnter={pluck}
      className={`block h-4 overflow-visible ${className}`}
    >
      <motion.path d={d} fill="none" stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  );
}
