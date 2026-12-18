import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CmsEditBridge } from "@/components/cms/CmsEditBridge";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SiteContentProvider } from "@/components/SiteContentProvider";
import { AyudaView } from "@/components/views/AyudaView";
import { ContactoView } from "@/components/views/ContactoView";
import { GuitarraDelCerroView } from "@/components/views/GuitarraDelCerroView";
import { HomeView } from "@/components/views/HomeView";
import { NosotrosView } from "@/components/views/NosotrosView";
import { TallerView } from "@/components/views/TallerView";
import { loadDraftTexts, type SiteTexts } from "@/lib/cms/load";
import { STORE_VIEWS, type StoreView } from "@/lib/cms/sections";
import { ProductDetail } from "@/components/product/ProductDetail";
import { site } from "@/lib/site";
import { loadCatalog } from "@/lib/storefront/catalog";
import { storefrontConnected } from "@/lib/storefront/server";

/**
 * Vista previa para el editor del panel (Contenido web → «Tu sitio»): las mismas páginas de la
 * tienda, con los cambios sin publicar. Solo abre con la llave temporal que entrega el panel
 * (`?token=`); la API la valida. `?pagina=` elige cuál de las páginas se ve (por defecto, el inicio).
 * Nunca se guarda en caché ni se indexa, y solo se deja enmarcar por el panel (next.config.ts).
 */
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Vista previa", robots: { index: false, follow: false } };

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-8 text-center">
      <p>{children}</p>
    </main>
  );
}

export default async function CmsPreviewPage({ searchParams }: { searchParams: Promise<{ token?: string; pagina?: string }> }) {
  const { token, pagina } = await searchParams;
  if (!token) notFound();
  if (!storefrontConnected) return <Notice>Esta tienda aún no está conectada al panel.</Notice>;

  let texts: SiteTexts;
  try {
    texts = await loadDraftTexts(token);
  } catch {
    return <Notice>La vista previa caducó. Vuelve a abrirla desde el panel.</Notice>;
  }

  const view: StoreView = STORE_VIEWS.find((v) => v.id === pagina)?.id ?? "inicio";
  // Ficha de muestra: un producto con existencias y envío con costo, para que se vea ese texto
  const catalog = view === "inicio" || view === "producto" ? (await loadCatalog()).products : [];
  const inStock = catalog.filter((p) => p.variants.some((v) => v.stock > 0));
  const sample = inStock.find((p) => p.price < site.shipping.freeFrom) ?? inStock[0] ?? catalog[0];
  return (
    <SiteContentProvider content={texts.content} contact={texts.contact}>
      <Navbar />
      <main id="contenido">
        {view === "inicio" && <HomeView texts={texts} products={catalog} dock={false} />}
        {view === "taller" && <TallerView texts={texts} />}
        {view === "nosotros" && <NosotrosView texts={texts} />}
        {view === "ayuda" && <AyudaView texts={texts} />}
        {view === "contacto" && <ContactoView texts={texts} />}
        {view === "guitarra" && <GuitarraDelCerroView texts={texts} />}
        {view === "producto" && (sample ? <ProductDetail key={sample.slug} product={sample} /> : <Notice>Aún no hay productos en el catálogo para mostrar una ficha.</Notice>)}
      </main>
      <Footer c={texts.content} contact={texts.contact} />
      <CmsEditBridge sections={texts.placed} view={view} token={token} />
    </SiteContentProvider>
  );
}
