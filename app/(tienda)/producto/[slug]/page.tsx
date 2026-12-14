import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product/ProductDetail";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Container } from "@/components/ui/Container";
import { loadCatalog } from "@/lib/storefront/catalog";

export const revalidate = 60;

export async function generateStaticParams() {
  return (await loadCatalog()).products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = (await loadCatalog()).products.find((p) => p.slug === slug);
  return product ? { title: product.name, description: product.blurb || undefined } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { products } = await loadCatalog();
  const product = products.find((p) => p.slug === slug);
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
