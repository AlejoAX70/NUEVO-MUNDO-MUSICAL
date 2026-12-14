"use client";

import { CircleAlert, CircleCheck, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PENDING_PAYMENT_KEY } from "../CheckoutView";

type Status = "PENDING" | "APPROVED" | "DECLINED" | "ERROR" | "VOIDED" | "REFUNDED";
type View = { kind: "loading" } | { kind: "none" } | { kind: "status"; status: Status } | { kind: "slow" } | { kind: "offline" };

const FINAL: Status[] = ["APPROVED", "DECLINED", "ERROR", "VOIDED", "REFUNDED"];
const POLL_MS = 3000;
const GIVE_UP_MS = 90_000;

/**
 * Vuelta de Wompi. El estado real lo confirma el backend cuando recibe el aviso de Wompi,
 * así que se consulta cada pocos segundos hasta que deja de estar pendiente.
 */
export function ResultView() {
  const { clearLines } = useCart();
  // Solo el pago iniciado en este navegador vacía el carrito (no un enlace con una referencia ajena)
  const ownPayment = useRef(false);
  const [reference, setReference] = useState<string | null>(null);
  const [view, setView] = useState<View>({ kind: "loading" });
  const cleared = useRef(false);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("reference");
    let stored: string | null = null;
    try {
      stored = JSON.parse(localStorage.getItem(PENDING_PAYMENT_KEY) ?? "null")?.reference ?? null;
    } catch {
      stored = null;
    }
    const ref = fromUrl || stored;
    ownPayment.current = !!ref && ref === stored;
    if (!ref) {
      setView({ kind: "none" });
      return;
    }
    setReference(ref);

    let stop = false;
    let timer: number | undefined;
    const started = Date.now();
    const check = async () => {
      if (stop) return;
      try {
        const res = await fetch(`/api/storefront/payments/status?reference=${encodeURIComponent(ref)}`, { cache: "no-store" });
        if (res.status === 404) {
          setView({ kind: "none" });
          return;
        }
        if (!res.ok) throw new Error(String(res.status));
        const status = (await res.json()).status as Status;
        if (stop) return;
        if (FINAL.includes(status)) {
          setView({ kind: "status", status });
          return;
        }
        setView(Date.now() - started > GIVE_UP_MS ? { kind: "slow" } : { kind: "status", status: "PENDING" });
      } catch {
        if (stop) return;
        setView({ kind: "offline" });
      }
      timer = window.setTimeout(check, POLL_MS);
    };
    check();
    return () => {
      stop = true;
      window.clearTimeout(timer);
    };
  }, []);

  // Pago aprobado: el carrito ya se compró
  useEffect(() => {
    if (view.kind === "status" && view.status === "APPROVED" && !cleared.current) {
      cleared.current = true;
      if (!ownPayment.current) return;
      clearLines();
      localStorage.removeItem(PENDING_PAYMENT_KEY);
    }
  }, [view, clearLines]);

  const approved = view.kind === "status" && view.status === "APPROVED";
  const failed = view.kind === "status" && ["DECLINED", "ERROR", "VOIDED"].includes(view.status);
  const refunded = view.kind === "status" && view.status === "REFUNDED";
  const waiting = view.kind === "loading" || (view.kind === "status" && view.status === "PENDING") || view.kind === "offline";

  let title = "Estamos confirmando tu pago";
  let text = "Suele tardar unos segundos. No cierres esta página.";
  if (approved) {
    title = "Pago aprobado";
    text = "Gracias por tu compra. Ya recibimos tu pedido y empezamos a prepararlo. La factura electrónica llega a tu correo.";
  } else if (failed) {
    title = view.kind === "status" && view.status === "DECLINED" ? "El pago fue rechazado" : "El pago no se completó";
    text = "No se hizo ningún cobro. Tu carrito sigue guardado: puedes intentar de nuevo con otro medio de pago.";
  } else if (refunded) {
    title = "Este pago fue devuelto";
    text = "El dinero de esta compra se devolvió a tu medio de pago.";
  } else if (view.kind === "slow") {
    title = "Tu pago sigue en proceso";
    text = "Wompi todavía no nos confirma el resultado. Puede tardar unos minutos según el medio de pago. Guarda la referencia; si ya te cobraron, tu pedido queda registrado en cuanto llegue la confirmación.";
  } else if (view.kind === "offline") {
    text = "No pudimos consultar el estado. Seguimos intentando; revisa tu conexión.";
  } else if (view.kind === "none") {
    title = "No encontramos un pago en curso";
    text = "Si acabas de pagar y ves este mensaje, escríbenos con tu comprobante y lo revisamos.";
  }

  return (
    <Container className="py-24 text-center lg:py-32">
      <div className="mx-auto max-w-xl" role="status" aria-live="polite">
        <span className={`mx-auto flex size-16 items-center justify-center rounded-full ${approved ? "bg-ok/10 text-ok" : failed ? "bg-[#b3402e]/10 text-[#8f2f20]" : "bg-cream text-brass-deep"}`}>
          {approved ? <CircleCheck className="size-8" /> : waiting ? <Loader2 className="size-8 animate-spin" /> : <CircleAlert className="size-8" />}
        </span>
        <h1 className="mt-6 text-4xl font-semibold sm:text-5xl">{title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">{text}</p>
        {reference && view.kind !== "none" && (
          <p className="mt-6 text-sm text-warmgray">
            Referencia del pago: <span className="font-semibold text-ink">{reference}</span>
          </p>
        )}
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {failed && <Button href="/checkout">Intentar de nuevo</Button>}
          {(approved || refunded || view.kind === "none" || view.kind === "slow") && <Button href="/catalogo">Seguir viendo instrumentos</Button>}
          {!approved && (
            <Button href="/contacto" variant="outline">
              Necesito ayuda
            </Button>
          )}
        </div>
      </div>
    </Container>
  );
}
