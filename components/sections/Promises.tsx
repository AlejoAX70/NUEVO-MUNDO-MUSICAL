import { CreditCard, MapPin, Truck, Wrench } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import type { SiteContent } from "@/lib/cms/sections";

/** Icono de cada promesa: el que diga el panel (`icon`) o, si no lo conoce, el de su puesto. */
const ICONS = { truck: Truck, wrench: Wrench, "map-pin": MapPin, "credit-card": CreditCard } as const;
const BY_ORDER = [Truck, Wrench, MapPin, CreditCard];

export function Promises({ c }: { c: SiteContent }) {
  const items = c.promesas.items.map((item, i) => ({ ...item, Icon: ICONS[item.icon as keyof typeof ICONS] ?? BY_ORDER[i % BY_ORDER.length] }));
  return (
    <section data-cms="promesas" className="border-y border-ink/10 bg-cream py-12">
      <Container>
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ Icon, title, text }, i) => (
            <li key={i}>
              <Reveal delay={i * 0.08} className="flex gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-bone text-brass-deep shadow-soft">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-sans text-sm font-semibold tracking-normal text-ink">{title}</h3>
                  <p className="mt-1 text-sm leading-snug text-ink-soft">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
