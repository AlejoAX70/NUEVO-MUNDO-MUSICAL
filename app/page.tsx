import { Brands } from "@/components/sections/Brands";
import { Featured } from "@/components/sections/Featured";
import { Hero } from "@/components/sections/Hero";
import { KeysNav } from "@/components/sections/KeysNav";
import { Kits } from "@/components/sections/Kits";
import { Promises } from "@/components/sections/Promises";
import { StoreSection } from "@/components/sections/StoreSection";
import { Story } from "@/components/sections/Story";
import { Workshop } from "@/components/sections/Workshop";
import { StageDock, StageProvider } from "@/components/stage/HeroStage";
import { getProduct, products, totalStock } from "@/lib/catalog";

export default function HomePage() {
  const featured = getProduct("guitarra-electrica-tairona-st1")!;
  // Una muestra variada: lo primero disponible de cada familia y luego el resto
  const pool = products.filter((p) => !p.isKit && p.slug !== featured.slug && totalStock(p) > 0 && p.family !== "accesorios");
  const firsts = pool.filter((p, i, a) => a.findIndex((o) => o.family === p.family) === i);
  const showcase = [...firsts, ...pool.filter((p) => !firsts.includes(p))].slice(0, 8);
  const kits = products.filter((p) => p.isKit);

  return (
    <StageProvider product={featured}>
      <Hero />
      <KeysNav />
      <Promises />
      <Featured products={showcase} />
      <Kits kits={kits} />
      <Brands />
      <Workshop />
      <Story />
      <StoreSection />
      <StageDock />
    </StageProvider>
  );
}
