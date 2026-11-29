import { Music2 } from "lucide-react";
import { brands } from "@/lib/catalog";

/** Marcas en cinta continua. Se detiene al pasar el cursor. */
export function Brands() {
  const row = [...brands, ...brands, ...brands];
  return (
    <section aria-label="Marcas" className="overflow-hidden border-y border-ink/10 bg-bone py-10">
      <p className="eyebrow text-center">Marcas que trabajamos</p>
      <div className="group mt-7 flex [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]">
        <ul className="flex shrink-0 animate-marquee items-center group-hover:[animation-play-state:paused]">
          {[...row, ...row].map((b, i) => (
            <li key={i} className="flex items-center gap-10 pl-10">
              <span className="font-serif text-3xl font-black tracking-tight text-ink/80 sm:text-4xl">{b}</span>
              <Music2 aria-hidden className="size-4 text-brass" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
