import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { PromoModal } from "@/components/banners/PromoModal";
import { loadSiteTexts } from "@/lib/cms/load";

/** Todas las páginas públicas de la tienda: menú, contenido, pie, carrito y WhatsApp. */
export default async function StoreLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { content, contact } = await loadSiteTexts();
  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-sm focus:text-bone"
      >
        Saltar al contenido principal
      </a>
      <Navbar />
      <main id="contenido">{children}</main>
      <Footer c={content} contact={contact} />
      <CartDrawer />
      <WhatsAppFab />
      <PromoModal />
    </>
  );
}
