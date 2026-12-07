import { CreditCard, MapPin, Truck, Wrench } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { formatCOP } from "@/lib/format";
import { site } from "@/lib/site";

const items = [
  { Icon: Truck, title: "Envío a todo el país", text: `Gratis desde ${formatCOP(site.shipping.freeFrom)}. Llega en ${site.shipping.days}.` },
  { Icon: Wrench, title: "Revisado en el taller", text: "Cada instrumento sale calibrado y afinado, listo para tocar." },
  { Icon: MapPin, title: "Recoge en la sede", text: "Compra en línea y pasa por él sin costo. También puedes probarlo." },
  { Icon: CreditCard, title: "Pago seguro con Wompi", text: "Tarjetas, PSE, Nequi y corresponsales Bancolombia." },
];

export function Promises() {
  return (
    <section className="border-y border-ink/10 bg-cream py-12">
      <Container>
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ Icon, title, text }, i) => (
            <li key={title}>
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
