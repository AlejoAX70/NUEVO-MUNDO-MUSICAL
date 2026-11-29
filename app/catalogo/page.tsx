import type { Metadata } from "next";
import { CatalogView } from "@/components/product/CatalogView";
import { PageHeader } from "@/components/ui/PageHeader";
import { getFamily } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Instrumentos",
  description: "Guitarras, teclados, percusión, vientos, acordeones y accesorios. Filtra por nivel, marca y precio.",
};

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ familia?: string; kits?: string }> }) {
  const { familia, kits } = await searchParams;
  const family = familia ? getFamily(familia) : undefined;
  return (
    <>
      <PageHeader
        eyebrow={kits ? "Empieza a tocar" : "Catálogo"}
        title={kits ? "Kits para empezar" : (family?.label ?? "Todos los instrumentos")}
        intro={kits ? "Instrumento y accesorios en una sola compra, calibrados en el taller." : (family?.blurb ?? "Todo sale revisado de nuestro taller. Filtra por nivel, marca o precio, o escríbenos y te ayudamos a elegir.")}
      />
      <CatalogView key={`${family?.id ?? "todo"}-${kits ?? ""}`} initialFamily={family?.id} initialKits={!!kits} />
    </>
  );
}
