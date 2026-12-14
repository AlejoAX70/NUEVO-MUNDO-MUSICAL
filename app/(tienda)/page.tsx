import { HomeView } from "@/components/views/HomeView";
import { loadSiteTexts } from "@/lib/cms/load";
import { loadCatalog } from "@/lib/storefront/catalog";

export default async function HomePage() {
  const [{ products }, texts] = await Promise.all([loadCatalog(), loadSiteTexts()]);
  return <HomeView texts={texts} products={products} />;
}
