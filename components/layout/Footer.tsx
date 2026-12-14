import Link from "next/link";
import { Facebook, Instagram, MapPin, MessageCircle, Youtube } from "lucide-react";
import { loadCatalog } from "@/lib/storefront/catalog";
import { waLink, type SiteContact } from "@/lib/cms/contact";
import type { SiteContent } from "@/lib/cms/sections";
import { site } from "@/lib/site";
import { Logo } from "./Logo";

/** Destinos de la columna «La tienda»; el texto de cada uno viene de `pie.enlaces`, en este orden. */
const FOOTER_LINKS = ["/nosotros", "/taller", "/catalogo?familia=accesorios", "/guitarra-del-cerro", "/ayuda#envios", "/ayuda#garantia", "/ayuda#cambios", "/contacto"];

export async function Footer({ c, contact }: { c: SiteContent; contact: SiteContact }) {
  const { families } = await loadCatalog();
  const { pie, sede } = c;
  return (
    <footer data-cms="pie" className="bg-night text-bone/75">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-4 lg:px-12">
        <div>
          <Logo className="text-bone" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">{pie.description}</p>
          <div className="mt-6 flex gap-2">
            {[
              { href: contact.social.instagram, icon: Instagram, label: "Instagram" },
              { href: contact.social.facebook, icon: Facebook, label: "Facebook" },
              { href: contact.social.youtube, icon: Youtube, label: "YouTube" },
            ].map(({ href, icon: Icon, label }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex size-11 items-center justify-center rounded-full border border-bone/15 transition-colors duration-300 hover:border-brass-soft hover:text-brass-soft">
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Instrumentos">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brass-soft">{pie.columna_1}</h2>
          <ul className="mt-5 space-y-2.5 text-sm">
            {families.map((f) => (
              <li key={f.id}>
                <Link href={`/catalogo?familia=${f.id}`} className="transition-colors hover:text-bone">
                  {f.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="La tienda">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brass-soft">{pie.columna_2}</h2>
          <ul className="mt-5 space-y-2.5 text-sm">
            {FOOTER_LINKS.map((href, i) => [href, pie.enlaces[i] ?? ""]).filter(([, label]) => label).map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="transition-colors hover:text-bone">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brass-soft">{pie.columna_3}</h2>
          <p className="mt-5 flex gap-2 text-sm leading-relaxed">
            <MapPin className="mt-0.5 size-4 shrink-0 text-brass-soft" />
            <span>
              {contact.address}
              {contact.city && (
                <>
                  <br />
                  {contact.city}
                </>
              )}
            </span>
          </p>
          <ul className="mt-4 space-y-1 text-sm">
            {sede.horario.map((h, i) => (
              <li key={i} className="flex justify-between gap-4">
                <span>{h.días}</span>
                <span className="text-bone/55">{h.horas}</span>
              </li>
            ))}
          </ul>
          <a
            href={waLink(contact.whatsapp, "Hola, quiero asesoría para elegir un instrumento.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-bone px-5 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-brass-soft"
          >
            <MessageCircle className="size-4" /> {contact.phoneDisplay}
          </a>
        </div>
      </div>
      <div className="border-t border-bone/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-bone/45 sm:flex-row sm:justify-between sm:px-8 lg:px-12">
          <span>© {new Date().getFullYear()} {site.name}. {pie.nota_legal}</span>
          {pie.aviso && <span>{pie.aviso}</span>}
        </div>
      </div>
    </footer>
  );
}
