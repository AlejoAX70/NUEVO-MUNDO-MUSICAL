"use client";

import { motion } from "framer-motion";
import type { Product } from "@/lib/catalog";
import { EASE, viewportOnce } from "@/lib/motion";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, className = "grid-cols-2 lg:grid-cols-4" }: { products: Product[]; className?: string }) {
  return (
    <motion.ul
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
      className={`grid gap-x-4 gap-y-10 sm:gap-x-6 ${className}`}
    >
      {products.map((p) => (
        <motion.li key={p.slug} variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}>
          <ProductCard product={p} />
        </motion.li>
      ))}
    </motion.ul>
  );
}
