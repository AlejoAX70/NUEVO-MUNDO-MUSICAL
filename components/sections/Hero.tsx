"use client";

import Link from "next/link";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Plus } from "lucide-react";
import { Fragment, useRef } from "react";
import { InstrumentArt } from "@/components/art/InstrumentArt";
import { useStage } from "@/components/stage/HeroStage";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { useCatalog } from "@/components/CatalogProvider";
import { discountPercent, formatCOP } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { useSiteContent } from "@/components/SiteContentProvider";
import { useSound } from "@/lib/sound";

/* ── Pentagrama que se deja pulsar ─────────────────────────────────────── */

const STAFF_W = 1000;
const STAFF_H = 300;
const LINES = [60, 105, 150, 195, 240];

/** Una línea del pentagrama: se comba hacia el cursor cuando pasa cerca. */
function StaffLine({ y, px, py, active, accent }: { y: number; px: MotionValue<number>; py: MotionValue<number>; active: MotionValue<number>; accent: boolean }) {
  const d = useTransform([px, py, active], ([x, cy, a]: number[]) => {
    const dist = cy - y;
    const amp = dist * Math.exp(-(dist * dist) / 3200) * 1.5 * a;
    const b = y + amp;
    return `M0 ${y} L${x - 170} ${y} C${x - 85} ${y} ${x - 60} ${b} ${x} ${b} C${x + 60} ${b} ${x + 85} ${y} ${x + 170} ${y} L${STAFF_W} ${y}`;
  });
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={accent ? "var(--color-brass)" : "var(--color-bone)"}
      strokeOpacity={accent ? 0.55 : 0.16}
      strokeWidth={1.4}
      vectorEffect="non-scaling-stroke"
    />
  );
}

/* ── Titular: cada renglón sube desde detrás de su propia línea ─────────── */

function Line({ children, i }: { children: React.ReactNode; i: number }) {
  return (
    <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
      <motion.span
        className="block"
        initial={{ y: "110%", rotate: 4 }}
        animate={{ y: 0, rotate: 0 }}
        transition={{ duration: 0.95, delay: 0.15 + i * 0.12, ease: EASE }}
        style={{ transformOrigin: "left bottom" }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Portada tipo afiche: titular enorme, un disco de latón con el instrumento encima,
 * pentagrama que se pulsa con el cursor y una cinta inclinada con las familias.
 */
export function Hero() {
  const { families } = useCatalog();
  const { portada } = useSiteContent().c;
  // Título del panel: un renglón por línea; lo que va entre asteriscos sale en cursiva con el
  // subrayado a mano y, en ese mismo renglón, el resto queda solo con el contorno.
  const titleLines = portada.title.split("\n").map((line) => line.split("*"));
  const TICKER = families.map((f) => f.short);
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { product, variant, setVariantId, addFeatured, setDocked } = useStage();
  const { pluck } = useSound();
  const off = discountPercent(product.price, product.compareAt);
  const soldOut = variant.stock <= 0;

  // Cursor: mueve las capas a distinta profundidad y pulsa el pentagrama
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 70, damping: 18 });
  const sy = useSpring(my, { stiffness: 70, damping: 18 });
  const staffX = useSpring(useMotionValue(STAFF_W * 0.3), { stiffness: 160, damping: 14 });
  const staffY = useSpring(useMotionValue(STAFF_H / 2), { stiffness: 160, damping: 9, mass: 0.6 });
  const staffOn = useSpring(useMotionValue(0), { stiffness: 120, damping: 10 });
  const staffRef = useRef<SVGSVGElement>(null);

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
    const s = staffRef.current?.getBoundingClientRect();
    if (s) {
      staffX.set(((e.clientX - s.left) / s.width) * STAFF_W);
      staffY.set(((e.clientY - s.top) / s.height) * STAFF_H);
      staffOn.set(1);
    }
  };
  const onPointerLeave = () => {
    mx.set(0);
    my.set(0);
    staffOn.set(0);
  };

  const artX = useTransform(sx, (v) => v * -34);
  const artY = useTransform(sy, (v) => v * -24);
  const discX = useTransform(sx, (v) => v * 16);
  const discY = useTransform(sy, (v) => v * 12);
  const tagX = useTransform(sx, (v) => v * 30);
  const sealX = useTransform(sx, (v) => v * -52);
  const sealY = useTransform(sy, (v) => v * -40);

  // Scroll: el instrumento gira y el disco crece mientras la portada se va
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const artRotate = useTransform(scrollYProgress, [0, 1], [-6, reduce ? -6 : -34]);
  const artDrop = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 120]);
  const discScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.35]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -70]);

  // Al pasar la portada, el instrumento queda abajo como reproductor
  useMotionValueEvent(scrollYProgress, "change", (v) => setDocked(v > 0.7));

  return (
    <section
      ref={ref}
      data-cms="portada"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="on-dark relative isolate overflow-hidden bg-night text-bone lg:min-h-[calc(100dvh-104px)]"
    >
      {/* Trama de puntos y resplandor */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(rgb(248_244_236/0.09)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_70%_45%,#000_10%,transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 -z-20 size-[560px] rounded-full bg-brass/15 blur-[130px]" />

      {/* Pentagrama */}
      <svg
        ref={staffRef}
        aria-hidden
        viewBox={`0 0 ${STAFF_W} ${STAFF_H}`}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-[34%] -z-10 h-[300px] w-full overflow-visible"
      >
        {LINES.map((y, i) => (
          <StaffLine key={y} y={y} px={staffX} py={staffY} active={staffOn} accent={i === 2} />
        ))}
      </svg>

      {/* Texto vertical en el borde */}
      <span aria-hidden className="absolute left-3 top-1/2 hidden origin-left -translate-y-1/2 -rotate-90 translate-x-3 text-[0.62rem] font-semibold uppercase tracking-[0.5em] text-bone/35 xl:block">
        {portada.texto_lateral}
      </span>

      <Container className="relative pb-36 pt-12 lg:pb-36 lg:pt-14">
        <div className="lg:grid lg:grid-cols-[1.4fr_1fr] lg:items-center lg:gap-6">
          {/* Titular */}
          <motion.div style={{ y: titleY }} className="relative z-10">
            <motion.span initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, ease: EASE }} className="eyebrow on-dark inline-flex items-center gap-3">
              <span className="h-px w-10 bg-brass" />
              {portada.eyebrow}
            </motion.span>

            <h1 className="mt-6 text-[clamp(2.7rem,5.7vw,5.4rem)] leading-[0.95] lg:whitespace-nowrap font-black tracking-[-0.03em]">
              {titleLines.map((parts, l) => (
                <Line key={l} i={l}>
                  {parts.length === 1
                    ? parts[0]
                    : parts.map((part, i) =>
                        i % 2 === 0 ? (
                          part.trim() && (
                            <Fragment key={i}>
                              {i > 0 && " "}
                              <span className="text-transparent [-webkit-text-stroke:1.5px_var(--color-bone)]">{part.trim()}</span>{" "}
                            </Fragment>
                          )
                        ) : (
                          <span key={i} className="relative inline-block font-medium italic text-brass-soft">
                            {part}
                            {/* Subrayado a mano, se dibuja al final */}
                            <svg aria-hidden viewBox="0 0 300 24" preserveAspectRatio="none" className="absolute -bottom-[0.12em] left-0 h-[0.2em] w-full overflow-visible">
                              <motion.path
                                d="M4 14 C 50 2, 90 22, 140 12 S 240 4, 296 13"
                                fill="none"
                                stroke="var(--color-brass)"
                                strokeWidth="5"
                                strokeLinecap="round"
                                vectorEffect="non-scaling-stroke"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.9, delay: 1.15, ease: EASE }}
                              />
                            </svg>
                          </span>
                        )
                      )}
                </Line>
              ))}
            </h1>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.75, ease: EASE }}>
              <p className="mt-9 max-w-md text-lg leading-relaxed text-bone/70">
                {portada.description}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/catalogo" variant="brass">
                  {portada.primary_btn_label}
                </Button>
                <Button href="/catalogo?familia=accesorios" variant="outline-light">
                  {portada.secondary_btn_label}
                </Button>
              </div>
            </motion.div>
          </motion.div>

          {/* Composición gráfica: disco + instrumento + sello + etiqueta */}
          <div className="relative mx-auto mt-16 w-[min(82vw,380px)] lg:mx-0 lg:mt-0 lg:w-[min(36vw,60vh,500px)] lg:justify-self-end">
            <div className="relative aspect-square">
              {/* Disco de latón con surcos */}
              <motion.div
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 1.1, delay: 0.2, ease: EASE }}
                className="absolute inset-0"
              >
                <motion.div style={{ x: discX, y: discY, scale: discScale }} className="relative size-full rounded-full bg-brass shadow-[0_40px_90px_-30px_rgb(196_134_42/0.7)]">
                  <span className="absolute inset-0 animate-vinyl rounded-full bg-[repeating-radial-gradient(circle,transparent_0_13px,rgb(12_10_8/0.13)_13px_14px)] [animation-duration:50s]" />
                  <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_210deg,transparent_0_8%,rgb(255_255_255/0.28)_13%,transparent_20%_58%,rgb(255_255_255/0.16)_63%,transparent_70%)]" />
                  <span className="absolute inset-[42%] rounded-full bg-night" />
                </motion.div>
              </motion.div>
              {/* Aro exterior punteado */}
              <span aria-hidden className="absolute -inset-[9%] animate-vinyl rounded-full border border-dashed border-bone/25 [animation-direction:reverse] [animation-duration:90s]" />

              {/* Instrumento */}
              <motion.div style={{ x: artX, y: artY }} className="absolute -inset-[16%]">
                <motion.div style={{ rotate: artRotate, y: artDrop }} className="size-full">
                  <motion.div
                    key={variant.id}
                    initial={{ scale: 0.6, rotate: 30, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 140, damping: 14, delay: 0.1 }}
                    className="size-full"
                  >
                    <motion.div animate={reduce ? undefined : { y: [0, -12, 0], rotate: [0, 1.5, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} className="size-full">
                      <InstrumentArt art={product.art} accent={variant.hex} className="size-full text-night drop-shadow-[0_30px_26px_rgb(0_0_0/0.55)]" />
                    </motion.div>
                  </motion.div>
                </motion.div>
              </motion.div>

              {/* Sello giratorio con el descuento */}
              <motion.div style={{ x: sealX, y: sealY }} className="absolute -left-[10%] top-[2%] size-[30%] min-w-24">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12, delay: 1 }} className="relative size-full rounded-full bg-bone text-night shadow-lift">
                  <svg viewBox="0 0 100 100" className="absolute inset-0 animate-vinyl [animation-duration:16s]" aria-hidden>
                    <defs>
                      <path id="hero-seal" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
                    </defs>
                    <text fontSize="7.4" fontWeight="700" textLength="232" lengthAdjust="spacing" fill="currentColor" className="font-sans uppercase">
                      <textPath href="#hero-seal">{portada.texto_del_sello}</textPath>
                    </text>
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center font-serif text-[clamp(1.1rem,2vw,1.7rem)] font-black">{off > 0 ? `−${off}%` : "Nuevo"}</span>
                </motion.div>
              </motion.div>
            </div>

            {/* Etiqueta del instrumento, como colgada */}
            <motion.div
              initial={{ opacity: 0, y: 40, rotate: 8 }}
              animate={{ opacity: 1, y: 0, rotate: -3 }}
              transition={{ type: "spring", stiffness: 120, damping: 13, delay: 0.9 }}
              style={{ x: tagX }}
              className="relative z-20 -mt-14 w-[min(100%,330px)] rounded-2xl bg-bone p-4 text-ink shadow-lift lg:-ml-16"
            >
              <span aria-hidden className="absolute -top-2 left-6 size-4 rounded-full border-[3px] border-bone bg-night" />
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-brass-deep">
                {product.brand} · {product.type}
              </p>
              <Link href={`/producto/${product.slug}`} className="mt-1 block font-serif text-[1.05rem] leading-tight font-semibold hover:text-brass-deep">
                {product.name}
              </Link>
              <div className="mt-3 flex items-center justify-between gap-3">
                <div role="radiogroup" aria-label="Acabado" className="flex items-center gap-1.5">
                  {product.variants.map((v, i) => (
                    <button
                      key={v.id}
                      type="button"
                      role="radio"
                      aria-checked={v.id === variant.id}
                      aria-label={`${v.name}${v.stock <= 0 ? ", agotado" : ""}`}
                      title={v.name}
                      onClick={() => {
                        setVariantId(v.id);
                        pluck(i * 4);
                      }}
                      className={`size-7 cursor-pointer rounded-full border-2 border-bone ring-2 transition-all duration-300 ${v.id === variant.id ? "scale-110 ring-ink" : "ring-ink/15 hover:ring-ink/40"}`}
                      style={{ backgroundColor: v.hex }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-right leading-none">
                    {product.compareAt && <span className="block text-[0.68rem] text-warmgray line-through">{formatCOP(product.compareAt)}</span>}
                    <span className="font-serif text-xl font-semibold tabular-nums">{formatCOP(product.price)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={addFeatured}
                    disabled={soldOut}
                    aria-label={`Añadir ${product.name} al carrito`}
                    className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-ink text-bone transition-colors duration-300 hover:bg-brass-deep disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="size-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </Container>

      {/* Cinta inclinada con las familias */}
      <div aria-hidden className="pointer-events-none absolute -inset-x-6 bottom-9 -rotate-2 border-y-2 border-night bg-brass py-2.5 text-night shadow-[0_18px_40px_-10px_rgb(0_0_0/0.6)]">
        <div className="flex w-max animate-marquee [animation-duration:32s]">
          {[0, 1, 2, 3].map((k) => (
            <span key={k} className="flex shrink-0 items-center">
              {TICKER.map((t) => (
                <span key={t} className="flex items-center gap-6 pl-6 font-serif text-xl font-black uppercase tracking-tight sm:text-2xl">
                  {t}
                  <span className="text-base">✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
