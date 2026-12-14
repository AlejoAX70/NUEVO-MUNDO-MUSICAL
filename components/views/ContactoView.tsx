import { Mail, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/sections/ContactForm";
import { StoreSection } from "@/components/sections/StoreSection";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { RichTitle, plainTitle } from "@/components/ui/RichTitle";
import { waLink } from "@/lib/cms/contact";
import type { SiteTexts } from "@/lib/cms/load";

export function ContactoView({ texts }: { texts: SiteTexts }) {
  const { content: c, contact } = texts;
  const head = c.contacto_encabezado;
  // El orden de las tarjetas es fijo: primero WhatsApp, después el correo
  const [wa, mail] = head.items;
  const cards = [
    { href: waLink(contact.whatsapp, "Hola, quiero asesoría para elegir un instrumento."), Icon: MessageCircle, title: wa?.title ?? "WhatsApp", text: contact.phoneDisplay, note: wa?.text ?? "" },
    { href: `mailto:${contact.email}`, Icon: Mail, title: mail?.title ?? "Correo", text: contact.email, note: mail?.text ?? "" },
  ];
  return (
    <>
      <PageHeader cms="contacto_encabezado" eyebrow={head.eyebrow} title={<RichTitle text={head.title} />} intro={head.intro || undefined} />
      <section className="bg-bone py-20 lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal className="space-y-4">
              <div data-cms="contacto_encabezado" className="space-y-4">
                {cards.map(({ href, Icon, title, text, note }, i) => (
                  <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="flex gap-5 rounded-3xl border border-ink/10 p-6 transition-colors duration-300 hover:border-brass hover:bg-cream">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ink text-brass-soft">
                      <Icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-warmgray">{title}</span>
                      <span className="mt-1 block font-serif text-xl font-semibold">{text}</span>
                      <span className="mt-1 block text-sm text-ink-soft">{note}</span>
                    </span>
                  </a>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.1} className="rounded-3xl bg-cream p-6 sm:p-9">
              <div data-cms="contacto_formulario">
                <h2 className="text-2xl font-semibold">{plainTitle(c.contacto_formulario.title)}</h2>
                <div className="mt-6">
                  <ContactForm />
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
      <StoreSection c={c} contact={contact} />
    </>
  );
}
