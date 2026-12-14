import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RichTitle } from "@/components/ui/RichTitle";
import type { Product } from "@/lib/catalog";
import type { SiteContent } from "@/lib/cms/sections";

export function Featured({ products, c }: { products: Product[]; c: SiteContent }) {
  const { vitrina } = c;
  return (
    <section data-cms="vitrina" className="bg-bone py-20 lg:py-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow={vitrina.eyebrow} title={<RichTitle text={vitrina.title} />} />
          <Link href="/catalogo" className="group inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-brass-deep">
            {vitrina.primary_btn_label} <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-12">
          <ProductGrid products={products} />
        </div>
      </Container>
    </section>
  );
}
