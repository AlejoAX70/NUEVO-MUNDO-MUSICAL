"use client";

import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart/CartProvider";
import { CatalogProvider, type CatalogProps } from "@/components/CatalogProvider";
import { SiteContentProvider } from "@/components/SiteContentProvider";
import type { SiteContact } from "@/lib/cms/contact";
import type { SiteContent } from "@/lib/cms/sections";
import { SoundProvider } from "@/lib/sound";

export function Providers({ children, catalog, content, contact }: { children: ReactNode; catalog: CatalogProps; content: SiteContent; contact: SiteContact }) {
  return (
    <CatalogProvider {...catalog}>
      <SiteContentProvider content={content} contact={contact}>
        <SoundProvider>
          <CartProvider>{children}</CartProvider>
        </SoundProvider>
      </SiteContentProvider>
    </CatalogProvider>
  );
}
