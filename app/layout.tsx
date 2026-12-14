import type { Metadata, Viewport } from "next";
import { Fraunces, Instrument_Sans } from "next/font/google";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { PromoModal } from "@/components/banners/PromoModal";
import { Providers } from "@/components/Providers";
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

// El catálogo viene del panel: se refresca cada minuto y al instante cuando el backend avisa (/api/revalidate)
export const revalidate = 60;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const catalog = await loadCatalog();
  return (
    <html lang="es-CO" className={`${fraunces.variable} ${instrument.variable}`}>
      <head>
        {/* Color del sitio: se cambia en lib/theme.ts */}
        <style dangerouslySetInnerHTML={{ __html: paletteCss() }} />
      </head>
      <body>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-sm focus:text-bone"
        >
          Saltar al contenido principal
        </a>
        <Providers catalog={catalog}>
          <Navbar />
          <main id="contenido">{children}</main>
          <Footer />
          <CartDrawer />
          <WhatsAppFab />
          <PromoModal />
        </Providers>
      </body>
    </html>
  );
}
