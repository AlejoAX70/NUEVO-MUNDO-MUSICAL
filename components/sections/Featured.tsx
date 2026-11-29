import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Product } from "@/lib/catalog";

export function Featured({ products }: { products: Product[] }) {
  return (
    <section className="bg-bone py-20 lg:py-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="En vitrina" title="Lo que más se está llevando" />
          <Link href="/catalogo" className="group inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-brass-deep">
            Ver todo el catálogo <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-12">
          <ProductGrid products={products} />
        </div>
      </Container>
    </section>
  );
}
