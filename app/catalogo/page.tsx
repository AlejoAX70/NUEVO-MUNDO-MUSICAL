import type { Metadata } from "next";
import { CatalogView } from "@/components/product/CatalogView";
import { PageHeader } from "@/components/ui/PageHeader";
import { getFamily } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Instrumentos",
  description: "Guitarras, bajos, baterías, audio, teclados y accesorios.",
};

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ familia?: string; kits?: string; tipo?: string }> }) {
  const { familia, kits, tipo } = await searchParams;
  const family = familia ? getFamily(familia) : undefined;
  return (
    <>
      <PageHeader
        eyebrow={kits ? "Paquetes" : "Catálogo"}
        title={kits ? "Combo Musical" : (family?.label ?? "Todos los instrumentos")}
        intro={kits ? "Instrumento y accesorios en una sola compra, calibrados en el taller." : (family?.blurb ?? "Todo sale revisado de nuestro taller. Filtra por precio, o escríbenos y te ayudamos a elegir.")}
      />
      <CatalogView
        key={`${family?.id ?? "todo"}-${kits ?? ""}-${tipo ?? ""}`}
        initialFamily={family?.id}
        initialKits={!!kits}
        initialSub={family?.subfamilies?.some((s) => s.id === tipo) ? tipo : undefined}
      />
    </>
  );
}
