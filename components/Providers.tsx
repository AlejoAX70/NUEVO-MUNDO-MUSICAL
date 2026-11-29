"use client";

import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart/CartProvider";
import { SoundProvider } from "@/lib/sound";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SoundProvider>
      <CartProvider>{children}</CartProvider>
    </SoundProvider>
  );
}
