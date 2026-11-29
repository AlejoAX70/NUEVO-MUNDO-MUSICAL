import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatCOP } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Envíos, garantía y cambios", description: "Cómo enviamos, qué cubre la garantía y cómo cambiar o devolver un producto." };

/** Textos de EJEMPLO: las políticas definitivas las define el cliente (Ley 1480 de 2011). */
const sections = [
  {
    id: "envios",
    title: "Envíos y entregas",
    items: [
      `Enviamos a todo el país. El pedido llega en ${site.shipping.days} después de confirmado el pago.`,
      `El envío es gratis en compras desde ${formatCOP(site.shipping.freeFrom)}. Por debajo de ese valor cuesta ${formatCOP(site.shipping.flat)}.`,
      "Puedes recoger tu pedido en la sede sin costo. Te avisamos por WhatsApp cuando esté listo.",
      "Todo instrumento se revisa y se afina en el taller antes de empacarlo.",
      "Si la caja llega golpeada, anótalo en la guía de la transportadora y escríbenos el mismo día con fotos.",
    ],
  },
  {
    id: "garantia",
    title: "Garantía",
    items: [
      "Cada producto indica en su página cuántos meses de garantía tiene.",
      "La garantía cubre defectos de fabricación y la atiende nuestro propio taller.",
      "No cubre golpes, humedad, cuerdas, parches ni el desgaste normal por uso.",
      "Para hacerla efectiva basta con el número del pedido. Respondemos en un máximo de 15 días hábiles.",
    ],
  },
  {
    id: "cambios",
    title: "Cambios y devoluciones",
    items: [
      "Si compraste en línea, tienes 5 días hábiles desde que recibes el pedido para retractarte de la compra.",
      "El producto debe volver sin uso, con su empaque y accesorios.",
      "Devolvemos el dinero por el mismo medio de pago en un máximo de 30 días calendario.",
      "Por higiene, no tienen cambio boquillas, cañas, armónicas ni audífonos intraurales una vez abiertos.",
    ],
  },
  {
    id: "pagos",
    title: "Medios de pago",
    items: [
      "Los pagos en línea se procesan con Wompi: tarjetas de crédito y débito, PSE, Nequi y corresponsales Bancolombia.",
      "No guardamos los datos de tu tarjeta.",
      "En la sede también recibimos efectivo y datáfono.",
    ],
  },
];

export default function HelpPage() {
  return (
    <>
      <PageHeader eyebrow="Ayuda" title="Envíos, garantía y cambios" intro="Lo que conviene saber antes de comprar, sin letra pequeña." />
      <section className="bg-bone py-16 lg:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[220px_1fr]">
            <nav aria-label="En esta página" className="lg:sticky lg:top-32 lg:self-start">
              <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="block rounded-full border border-ink/15 px-4 py-2 text-sm font-medium hover:border-ink lg:border-0 lg:px-0 lg:hover:text-brass-deep">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="max-w-2xl space-y-16">
              {sections.map((s) => (
                <section key={s.id} id={s.id}>
                  <h2 className="text-3xl font-semibold">{s.title}</h2>
                  <ul className="mt-6 space-y-4 text-lg leading-relaxed text-ink-soft">
                    {s.items.map((t) => (
                      <li key={t} className="flex gap-4">
                        <span aria-hidden className="mt-3 h-px w-5 shrink-0 bg-brass" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
