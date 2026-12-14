import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import { loadSiteTexts } from "@/lib/cms/load";
import { site } from "@/lib/site";
import { loadCatalog } from "@/lib/storefront/catalog";
import { paletteCss } from "@/lib/theme";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
});

const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0c0a08",
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} · ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
  // Versión de muestra con datos de ejemplo: que los buscadores no la indexen.
  // Quitar (junto con `app/robots.ts`) al publicar la tienda real.
  robots: { index: false, follow: false },
};

// El catálogo y los textos vienen del panel: se refrescan cada minuto y al instante cuando el backend avisa (/api/revalidate)
export const revalidate = 60;

/**
 * Base de todo el sitio: tipografías, color y los datos del panel (catálogo y textos) para los
 * componentes de cliente. El menú y el pie los pone `app/(tienda)/layout.tsx`; la vista previa del
 * editor (`app/cms-preview`) arma los suyos con el borrador.
 */
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [catalog, texts] = await Promise.all([loadCatalog(), loadSiteTexts()]);
  return (
    <html lang="es-CO" className={`${fraunces.variable} ${instrument.variable}`}>
      <head>
        {/* Color del sitio: se cambia en lib/theme.ts */}
        <style dangerouslySetInnerHTML={{ __html: paletteCss() }} />
      </head>
      <body>
        <Providers catalog={catalog} content={texts.content} contact={texts.contact}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
