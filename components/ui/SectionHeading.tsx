import type { ReactNode } from "react";
import { Reveal } from "./Reveal";
import { VibratingString } from "./VibratingString";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  dark = false,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: string;
  align?: "left" | "center";
  dark?: boolean;
}) {
  const center = align === "center";
  return (
    <Reveal className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <span className={`eyebrow ${dark ? "on-dark" : ""}`}>{eyebrow}</span>
      <h2 className={`mt-3 text-3xl leading-[1.08] font-semibold sm:text-4xl lg:text-5xl ${dark ? "text-bone" : "text-ink"}`}>
        {title}
      </h2>
      <VibratingString className={`mt-5 w-28 ${center ? "mx-auto" : ""} ${dark ? "text-brass-soft" : "text-brass"}`} />
      {intro && <p className={`mt-5 text-base leading-relaxed sm:text-lg ${dark ? "text-bone/70" : "text-ink-soft"}`}>{intro}</p>}
    </Reveal>
  );
}
