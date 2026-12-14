"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { formatCOP } from "@/lib/format";
import { BookingError, cancelBooking, formatDay, formatTime, getBooking } from "@/lib/storefront/booking";
import type { ApiBooking } from "@/lib/storefront/types";

const STATUS: Record<ApiBooking["status"], string> = {
  PENDING: "Por confirmar",
  CONFIRMED: "Confirmada",
  IN_PROGRESS: "En curso",
  COMPLETED: "Realizada",
  CANCELLED: "Cancelada",
  NO_SHOW: "No asististe",
};

/** Consulta y cancelación de la cita del taller con el enlace que recibe quien agenda. */
export function BookingView({ token }: { token: string }) {
  const [booking, setBooking] = useState<ApiBooking | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getBooking(token)
      .then((b) => {
        if (!alive) return;
        setBooking(b);
        setState("ready");
      })
      .catch((e) => alive && setState(e instanceof BookingError && (e.status === 404 || e.status === 400) ? "missing" : "error"));
    return () => {
      alive = false;
    };
  }, [token]);

  const onCancel = async () => {
    setCancelError(null);
    setCancelling(true);
    try {
      setBooking(await cancelBooking(token));
      setConfirming(false);
    } catch (e) {
      setCancelError(e instanceof BookingError && e.status === 409 ? "Ya no se puede cancelar en línea porque falta muy poco. Escríbenos." : "No pudimos cancelar la cita. Intenta de nuevo.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <Container className="py-24 lg:py-32">
      <div className="mx-auto max-w-xl">
        {state === "loading" && (
          <p className="flex items-center gap-3 text-ink-soft">
            <Loader2 className="size-5 animate-spin" /> Buscando tu cita…
          </p>
        )}
        {state === "missing" && (
          <>
            <h1 className="text-4xl font-semibold">No encontramos esa cita</h1>
            <p className="mt-4 text-ink-soft">Revisa que el enlace esté completo. Si lo copiaste de un mensaje, ábrelo desde ahí.</p>
          </>
        )}
        {state === "error" && (
          <>
            <h1 className="text-4xl font-semibold">No pudimos cargar tu cita</h1>
            <p className="mt-4 text-ink-soft">Intenta de nuevo en un momento.</p>
          </>
        )}
        {state === "ready" && booking && (
          <>
            <span className="eyebrow">Taller · {booking.service.name}</span>
            <h1 className="mt-3 text-4xl font-semibold first-letter:uppercase sm:text-5xl">{formatDay(booking.date)}</h1>
            <p className="mt-2 font-serif text-2xl">{formatTime(booking.time)} · hora de Colombia</p>
            <dl className="mt-8 divide-y divide-ink/10 overflow-hidden rounded-3xl bg-cream text-sm">
              {[
                ["Estado", STATUS[booking.status]],
                ["Código", booking.reference],
                ["A nombre de", booking.customer.fullName],
                ["Duración", `${booking.durationMinutes} minutos`],
                ["Valor", `${formatCOP(booking.price.amount)}, se abona a la reparación`],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[40%_1fr] gap-4 px-5 py-3.5">
                  <dt className="text-warmgray">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>

            {booking.status === "CANCELLED" ? (
              <p role="status" className="mt-6 text-ink-soft">
                Esta cita está cancelada. Puedes agendar otra cuando quieras.
              </p>
            ) : booking.canCancel ? (
              confirming ? (
                <div className="mt-6 rounded-3xl border border-ink/15 p-5">
                  <p className="font-semibold">¿Cancelar esta cita?</p>
                  <p className="mt-1 text-sm text-ink-soft">El horario queda libre para otra persona.</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button type="button" onClick={onCancel} disabled={cancelling} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-bone disabled:opacity-50">
                      {cancelling && <Loader2 className="size-4 animate-spin" />} Sí, cancelar
                    </button>
                    <button type="button" onClick={() => setConfirming(false)} className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-ink/25 px-5 text-sm font-semibold">
                      No, la conservo
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirming(true)} className="mt-6 inline-flex min-h-11 cursor-pointer items-center rounded-full border border-ink/25 px-5 text-sm font-semibold transition-colors hover:border-ink">
                  Cancelar la cita
                </button>
              )
            ) : (
              <p className="mt-6 text-sm text-ink-soft">Esta cita ya no se puede cancelar en línea. Si necesitas cambiarla, escríbenos.</p>
            )}
            {cancelError && (
              <p role="alert" className="mt-4 rounded-2xl border border-[#b3402e]/30 p-4 text-sm text-[#8f2f20]">
                {cancelError}
              </p>
            )}
          </>
        )}
        <div className="mt-10">
          <Button href="/taller" variant="outline">
            Volver al taller
          </Button>
        </div>
      </div>
    </Container>
  );
}
