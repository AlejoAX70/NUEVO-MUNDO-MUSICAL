import type { Metadata } from "next";
import { ResultView } from "./ResultView";

export const metadata: Metadata = { title: "Resultado del pago", robots: { index: false } };

export default function CheckoutResultPage() {
  return <ResultView />;
}
