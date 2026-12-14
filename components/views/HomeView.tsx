import { Featured } from "@/components/sections/Featured";
import { Hero } from "@/components/sections/Hero";
import { KeysNav } from "@/components/sections/KeysNav";
import { Promises } from "@/components/sections/Promises";
import { StoreSection } from "@/components/sections/StoreSection";
import { Story } from "@/components/sections/Story";
import { Workshop } from "@/components/sections/Workshop";
import { StageDock, StageProvider } from "@/components/stage/HeroStage";
import { products as exampleProducts, totalStock, type Product } from "@/lib/catalog";
import type { SiteTexts } from "@/lib/cms/load";

/**
 * Panel sin productos todavía (tienda recién conectada): la portada necesita un instrumento que
 * mostrar, así que usa el de ejemplo marcado como agotado para que no se pueda comprar.
 */
function emptyStoreFeatured(): Product {
  const example = exampleProducts.find((p) => p.slug === "guitarra-electrica-tairona-st1") ?? exampleProducts[0];
  return { ...example, variants: example.variants.map((v) => ({ ...v, stock: 0 })) };
}

/**
 * La portada. La usan la página pública y la vista previa del editor, para que lo que se edita
 * sea idéntico a lo publicado. `dock`: la barra inferior con el instrumento (la vista previa no la lleva).
 */
export function HomeView({ texts, products, dock = true }: { texts: SiteTexts; products: Product[]; dock?: boolean }) {
  const { content: c, contact } = texts;
  // Destacado: la guitarra de la portada si sigue en el catálogo; si no, lo primero con existencias
  const featured = products.find((p) => p.slug === "guitarra-electrica-tairona-st1" && totalStock(p) > 0) ?? products.find((p) => totalStock(p) > 0 && p.family !== "accesorios") ?? products[0] ?? emptyStoreFeatured();
  // Una muestra variada: lo primero disponible de cada familia y luego el resto
  const pool = products.filter((p) => p.slug !== featured.slug && totalStock(p) > 0 && p.family !== "accesorios");
  const firsts = pool.filter((p, i, a) => a.findIndex((o) => o.family === p.family) === i);
  const showcase = [...firsts, ...pool.filter((p) => !firsts.includes(p))].slice(0, 8);

  return (
    <StageProvider product={featured}>
      <Hero />
      <KeysNav />
      <Promises c={c} />
      <Featured products={showcase} c={c} />
      <Workshop />
      <Story />
      <StoreSection c={c} contact={contact} />
      {dock && <StageDock />}
    </StageProvider>
  );
}
