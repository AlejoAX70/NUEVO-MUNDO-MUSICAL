import Link from "next/link";
import { Facebook, Instagram, MapPin, MessageCircle, Youtube } from "lucide-react";
import { loadCatalog } from "@/lib/storefront/catalog";
import { site, whatsappLink } from "@/lib/site";
import { Logo } from "./Logo";

export async function Footer() {
  const { families } = await loadCatalog();
  return (
    <footer className="bg-night text-bone/75">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-4 lg:px-12">
        <div>
          <Logo className="text-bone" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">{site.description}</p>
          <div className="mt-6 flex gap-2">
            {[
              { href: site.social.instagram, icon: Instagram, label: "Instagram" },
              { href: site.social.facebook, icon: Facebook, label: "Facebook" },
              { href: site.social.youtube, icon: Youtube, label: "YouTube" },
            ].map(({ href, icon: Icon, label }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex size-11 items-center justify-center rounded-full border border-bone/15 transition-colors duration-300 hover:border-brass-soft hover:text-brass-soft">
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Instrumentos">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brass-soft">Instrumentos</h2>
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
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brass-soft">La tienda</h2>
          <ul className="mt-5 space-y-2.5 text-sm">
            {[
              ["/nosotros", "Nuestra historia"],
              ["/taller", "Taller de instrumentos"],
              ["/catalogo?familia=accesorios", "Accesorios"],
              ["/guitarra-del-cerro", "Guitarra del Cerro"],
              ["/ayuda#envios", "Envíos y entregas"],
              ["/ayuda#garantia", "Garantía"],
              ["/ayuda#cambios", "Cambios y devoluciones"],
              ["/contacto", "Contacto"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="transition-colors hover:text-bone">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brass-soft">Visítanos</h2>
          <p className="mt-5 flex gap-2 text-sm leading-relaxed">
            <MapPin className="mt-0.5 size-4 shrink-0 text-brass-soft" />
            <span>
              {site.store.address}
              <br />
              {site.store.city}
            </span>
          </p>
          <ul className="mt-4 space-y-1 text-sm">
            {site.store.hours.map((h) => (
              <li key={h.days} className="flex justify-between gap-4">
                <span>{h.days}</span>
                <span className="text-bone/55">{h.time}</span>
              </li>
            ))}
          </ul>
          <a
            href={whatsappLink("Hola, quiero asesoría para elegir un instrumento.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-bone px-5 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-brass-soft"
          >
            <MessageCircle className="size-4" /> {site.phoneDisplay}
          </a>
        </div>
      </div>
      <div className="border-t border-bone/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-bone/45 sm:flex-row sm:justify-between sm:px-8 lg:px-12">
          <span>© {new Date().getFullYear()} {site.name}. Pagos seguros con Wompi · Crédito con Addi · Expedimos factura electrónica.</span>
          <span>Versión de muestra: productos, precios y datos de contacto son de ejemplo.</span>
        </div>
      </div>
    </footer>
  );
}
