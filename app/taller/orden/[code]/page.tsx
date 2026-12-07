import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { getOrder } from "@/lib/workshop-orders";
import { OrderView } from "./OrderView";

export const metadata: Metadata = { title: "Orden de taller", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ code: string }> }) {
  const code = decodeURIComponent((await params).code);
  const order = getOrder(code);

  if (!order) {
    return (
      <Container className="py-28 text-center">
        <h1 className="text-4xl font-semibold">No encontramos esa orden</h1>
        <p className="mt-3 text-ink-soft">Revisa el código que te llegó al pagar. En esta versión de muestra solo existe la orden NMM-T-0042.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Button href="/taller/orden/NMM-T-0042">Ver la orden de ejemplo</Button>
          <Button href="/taller" variant="outline">
            Volver al taller
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <>
      <PageHeader eyebrow={`Orden ${order.code}`} title={order.instrument} intro={order.problem}>
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-brass px-4 py-2 text-sm font-semibold text-night">{order.status}</p>
        <p className="mt-3 text-sm text-bone/55">Enviada desde {order.from}</p>
      </PageHeader>
      <OrderView order={order} />
    </>
  );
}
