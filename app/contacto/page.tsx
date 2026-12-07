import type { Metadata } from "next";
import { Mail, MessageCircle } from "lucide-react";
import { StoreSection } from "@/components/sections/StoreSection";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppForm } from "@/components/ui/WhatsAppForm";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = { title: "Contacto", description: "Escríbenos por WhatsApp, por correo o pasa por la sede." };

export default function ContactPage() {
  return (
    <>
      <PageHeader eyebrow="Contacto" title="Hablemos de música" intro="Para elegir un instrumento, cotizar para un colegio o una banda, o preguntar por un pedido." />
      <section className="bg-bone py-20 lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
            <Reveal className="space-y-4">
              {[
                { href: whatsappLink("Hola, quiero asesoría para elegir un instrumento."), Icon: MessageCircle, title: "WhatsApp", text: site.phoneDisplay, note: "La forma más rápida. Respondemos en horario de la sede." },
                { href: `mailto:${site.email}`, Icon: Mail, title: "Correo", text: site.email, note: "Para cotizaciones de colegios, iglesias y academias." },
              ].map(({ href, Icon, title, text, note }) => (
                <a key={title} href={href} target="_blank" rel="noopener noreferrer" className="flex gap-5 rounded-3xl border border-ink/10 p-6 transition-colors duration-300 hover:border-brass hover:bg-cream">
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
            </Reveal>
            <Reveal delay={0.1} className="rounded-3xl bg-cream p-6 sm:p-9">
              <h2 className="text-2xl font-semibold">Déjanos tu mensaje</h2>
              <div className="mt-6">
                <WhatsAppForm
                  intro="Hola, les escribo desde la página."
                  cta="Enviar por WhatsApp"
                  fields={[
                    { name: "nombre", label: "Tu nombre", required: true },
                    { name: "motivo", label: "¿En qué te ayudamos?", type: "select", required: true, options: ["Elegir un instrumento", "Un pedido que ya hice", "Taller y reparaciones", "Cotización para institución", "Otro"] },
                    { name: "mensaje", label: "Mensaje", type: "textarea", required: true },
                  ]}
                />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
      <StoreSection />
    </>
  );
}
