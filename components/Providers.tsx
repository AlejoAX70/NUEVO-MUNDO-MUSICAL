"use client";

import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart/CartProvider";
import { CatalogProvider, type CatalogProps } from "@/components/CatalogProvider";
import { SoundProvider } from "@/lib/sound";

export function Providers({ children, catalog }: { children: ReactNode; catalog: CatalogProps }) {
  return (
    <CatalogProvider {...catalog}>
      <SoundProvider>
        <CartProvider>{children}</CartProvider>
      </SoundProvider>
    </CatalogProvider>
  );
}
