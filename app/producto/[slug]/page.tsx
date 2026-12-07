import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product/ProductDetail";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Container } from "@/components/ui/Container";
import { getProduct, products } from "@/lib/catalog";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = getProduct((await params).slug);
  return product ? { title: product.name, description: product.blurb } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const related = products.filter((p) => p.family === product.family && p.slug !== product.slug).slice(0, 4);

  return (
    <>
      <ProductDetail key={product.slug} product={product} />
      {related.length > 0 && (
        <section className="border-t border-ink/10 bg-bone pb-32 pt-16 lg:pt-24">
          <Container>
            <h2 className="text-3xl font-semibold">También te puede servir</h2>
            <div className="mt-10">
              <ProductGrid products={related} />
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
