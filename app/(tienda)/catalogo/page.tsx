import type { Metadata } from "next";
import { CatalogView } from "@/components/product/CatalogView";
import { PageHeader } from "@/components/ui/PageHeader";
import { loadCatalog } from "@/lib/storefront/catalog";

export const metadata: Metadata = {
  title: "Instrumentos",
  description: "Guitarras, bajos, baterías, audio, teclados y accesorios.",
};

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ familia?: string; tipo?: string; q?: string }> }) {
  const { familia, tipo, q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 80) || undefined;
  const { families } = await loadCatalog();
  const family = familia ? families.find((f) => f.id === familia) : undefined;
  return (
    <>
      <PageHeader
        eyebrow={query ? "Búsqueda" : "Catálogo"}
        title={query ? `Resultados para «${query}»` : (family?.label ?? "Todos los instrumentos")}
        intro={family?.blurb ?? "Todo sale revisado de nuestro taller. Filtra por precio, o escríbenos y te ayudamos a elegir."}
      />
      <CatalogView
        key={`${family?.id ?? "todo"}-${tipo ?? ""}-${query ?? ""}`}
        initialQuery={query}
        initialFamily={family?.id}
        initialSub={family?.subfamilies?.some((s) => s.id === tipo) ? tipo : undefined}
      />
    </>
  );
}
