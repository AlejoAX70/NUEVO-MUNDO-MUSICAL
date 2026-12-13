"use client";

import { CalendarClock, CircleCheck, Loader2, Video, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useCatalog } from "@/components/CatalogProvider";
import { formatCOP } from "@/lib/format";
import { BookingError, createBooking, dateInZone, formatDay, formatTime, getAvailability, validPhone } from "@/lib/storefront/booking";
import type { ApiAvailability, ApiBooking, ApiSlot } from "@/lib/storefront/types";
import { MEET_BOOKING_EVENT } from "./VirtualDiagnosisButton";

const STORE_TZ = "America/Bogota";
const DAYS_AHEAD = 14;

/**
 * Agenda del diagnóstico por Meet: día → hora → datos. Los horarios son los reales del panel
 * (horario del taller menos lo ya agendado) y se muestran en la hora del negocio.
 * Se abre con los botones «Agenda tu cita por Meet» (evento `MEET_BOOKING_EVENT`).
 */
export function MeetBooking() {
  const { meet } = useCatalog();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<ApiAvailability | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<ApiSlot | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<ApiBooking | null>(null);

  const load = useCallback(async () => {
    if (!meet) return;
    setLoadError(false);
    setData(null);
    try {
      const days = Math.min(DAYS_AHEAD, Math.max(1, meet.maxAdvanceDays)) - 1;
      const res = await getAvailability(meet.serviceId, dateInZone(STORE_TZ), dateInZone(STORE_TZ, days));
      setData(res);
      const first = res.days.find((d) => d.slots.length > 0);
      setDay((prev) => (prev && res.days.some((d) => d.date === prev && d.slots.length > 0) ? prev : (first?.date ?? null)));
    } catch {
      setLoadError(true);
    }
  }, [meet]);

  useEffect(() => {
    const onOpen = () => {
      setOpen(true);
      setDone(null);
      setSlot(null);
      setError(null);
      load();
    };
    window.addEventListener(MEET_BOOKING_EVENT, onOpen);
    return () => window.removeEventListener(MEET_BOOKING_EVENT, onOpen);
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Al abrir, el foco entra al diálogo
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  if (!meet || !open) return null;

  const withSlots = data?.days.filter((d) => d.slots.length > 0) ?? [];
  const slots = withSlots.find((d) => d.date === day)?.slots ?? [];

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!slot) return;
    const f = new FormData(e.currentTarget);
    const v = (name: string) => String(f.get(name) ?? "").trim();
    if (!validPhone(v("phone"))) {
      setError("Revisa el celular: solo números, entre 7 y 15 dígitos.");
      return;
    }
    setError(null);
    setSending(true);
    try {
      const booking = await createBooking({
        serviceId: meet.serviceId,
        staffId: slot.staffId,
        startsAt: slot.startsAt,
        customer: { fullName: v("fullName"), phone: v("phone"), ...(v("email") ? { email: v("email") } : {}) },
        notes: [`Instrumento: ${v("instrument")}`, v("problem")].filter(Boolean).join(". ").slice(0, 480),
      });
      setDone(booking);
    } catch (err) {
      const status = err instanceof BookingError ? err.status : 0;
      if (status === 409) {
        setError("Alguien acaba de tomar esa hora. Elige otra.");
        setSlot(null);
        load();
      } else if (status === 429) setError("Muchos intentos seguidos. Espera un minuto e intenta de nuevo.");
      else if (status === 400) setError("Revisa tus datos e intenta de nuevo.");
      else if (status === 422) {
        setError("Esa hora ya no se puede agendar. Elige otra.");
        setSlot(null);
        load();
      }
      else setError("No pudimos agendar la cita. Intenta de nuevo.");
    } finally {
      setSending(false);
    }
  };

  const input = "mt-1.5 w-full rounded-2xl border border-ink/15 bg-bone px-4 py-3 text-base text-ink focus:border-brass-deep focus:outline-none";

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <button type="button" aria-label="Cerrar" onClick={() => setOpen(false)} className="absolute inset-0 cursor-default bg-night/70" />
      <div role="dialog" aria-modal="true" aria-labelledby="meet-title" className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[2rem] bg-cream text-ink sm:rounded-[2rem]">
        <header className="flex items-start justify-between gap-4 border-b border-ink/10 px-6 py-5 sm:px-8">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brass-deep">
              <Video className="size-4" /> Diagnóstico por Meet
            </p>
            <h2 id="meet-title" className="mt-1.5 font-serif text-2xl font-semibold">
              {done ? "Tu cita quedó agendada" : "Elige el día y la hora"}
            </h2>
          </div>
          <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Cerrar" className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ink/15 transition-colors hover:border-ink">
            <X className="size-5" />
          </button>
        </header>

        <div className="overflow-y-auto px-6 py-6 sm:px-8">
          {done ? (
            <div role="status">
              <CircleCheck className="size-10 text-ok" />
              <p className="mt-4 font-serif text-2xl font-semibold first-letter:uppercase">
                {formatDay(done.date)}, {formatTime(done.time)}
              </p>
              <p className="mt-1 text-sm text-warmgray">Hora de Colombia · {done.durationMinutes} minutos · Código {done.reference}</p>
              <p className="mt-5 leading-relaxed text-ink-soft">
                {done.status === "PENDING" ? "Recibimos tu solicitud; te confirmamos la cita por WhatsApp." : "Te escribimos al celular que dejaste con el enlace de Meet y el pago."} El diagnóstico cuesta {formatCOP(done.price.amount)} y se abona a la reparación.
              </p>
              <p className="mt-5 text-sm text-ink-soft">
                ¿No puedes ese día?{" "}
                <Link href={`/taller/cita/${done.publicToken}`} className="font-semibold underline underline-offset-2">
                  Consulta o cancela tu cita aquí
                </Link>
                . Guarda ese enlace.
              </p>
            </div>
          ) : loadError ? (
            <div role="alert">
              <p className="text-ink-soft">No pudimos cargar los horarios.</p>
              <button type="button" onClick={load} className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-full border border-ink/25 px-5 text-sm font-semibold hover:border-brass-deep">
                Intentar de nuevo
              </button>
            </div>
          ) : !data ? (
            <p className="flex items-center gap-3 text-ink-soft">
              <Loader2 className="size-5 animate-spin" /> Buscando horarios…
            </p>
          ) : withSlots.length === 0 ? (
            <p className="text-ink-soft">No hay horarios libres en los próximos días. Escríbenos y buscamos un espacio.</p>
          ) : (
            <form onSubmit={onSubmit} className="space-y-7">
              <fieldset>
                <legend className="text-sm font-semibold">1. Día</legend>
                <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                  {withSlots.map((d) => (
                    <button
                      key={d.date}
                      type="button"
                      aria-pressed={day === d.date}
                      onClick={() => {
                        setDay(d.date);
                        setSlot(null);
                      }}
                      className={`flex min-w-[4.5rem] shrink-0 cursor-pointer flex-col items-center rounded-2xl border px-3 py-2.5 transition-colors ${day === d.date ? "border-ink bg-ink text-bone" : "border-ink/15 bg-bone hover:border-ink/50"}`}
                    >
                      <span className="text-xs capitalize opacity-70">{formatDay(d.date, { weekday: "short" }).replace(".", "")}</span>
                      <span className="font-serif text-xl font-semibold">{formatDay(d.date, { day: "numeric" })}</span>
                      <span className="text-xs capitalize opacity-70">{formatDay(d.date, { month: "short" }).replace(".", "")}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-sm font-semibold">
                  2. Hora <span className="font-normal text-warmgray">(hora de Colombia)</span>
                </legend>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {slots.map((s) => (
                    <button
                      key={s.startsAt}
                      type="button"
                      aria-pressed={slot?.startsAt === s.startsAt}
                      onClick={() => setSlot(s)}
                      className={`min-h-11 cursor-pointer rounded-xl border text-sm font-medium tabular-nums transition-colors ${slot?.startsAt === s.startsAt ? "border-ink bg-ink text-bone" : "border-ink/15 bg-bone hover:border-ink/50"}`}
                    >
                      {formatTime(s.time)}
                    </button>
                  ))}
                </div>
              </fieldset>

              {slot && (
                <fieldset>
                  <legend className="text-sm font-semibold">3. Tus datos</legend>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium">
                      Nombre completo
                      <input name="fullName" required maxLength={120} autoComplete="name" className={input} />
                    </label>
                    <label className="block text-sm font-medium">
                      Celular (WhatsApp)
                      <input name="phone" required type="tel" inputMode="tel" minLength={7} maxLength={20} autoComplete="tel" className={input} />
                    </label>
                    <label className="block text-sm font-medium">
                      Correo <span className="font-normal text-warmgray">(opcional)</span>
                      <input name="email" type="email" maxLength={120} autoComplete="email" className={input} />
                    </label>
                    <label className="block text-sm font-medium">
                      ¿Qué instrumento es?
                      <input name="instrument" required maxLength={80} placeholder="Guitarra acústica, bajo, violín…" className={input} />
                    </label>
                    <label className="block text-sm font-medium sm:col-span-2">
                      ¿Qué le pasa? <span className="font-normal text-warmgray">(opcional)</span>
                      <textarea name="problem" rows={2} maxLength={300} className={input} />
                    </label>
                  </div>
                </fieldset>
              )}

              {error && (
                <p role="alert" className="rounded-2xl border border-[#b3402e]/30 bg-bone p-4 text-sm text-[#8f2f20]">
                  {error}
                </p>
              )}

              <div className="rounded-2xl bg-bone p-4 text-sm leading-relaxed text-ink-soft">
                <p className="flex items-start gap-2.5">
                  <CalendarClock className="mt-0.5 size-4 shrink-0 text-brass-deep" />
                  <span>
                    {slot && day ? (
                      <>
                        <strong className="font-semibold text-ink">
                          {formatDay(day)}, {formatTime(slot.time)}
                        </strong>{" · "}
                      </>
                    ) : null}
                    Videollamada de {meet.durationMinutes} minutos. Cuesta {formatCOP(meet.price)} y se abona a la reparación; el enlace de Meet y el pago te llegan por WhatsApp.
                  </span>
                </p>
              </div>

              <button type="submit" disabled={!slot || sending} className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-ink px-7 text-sm font-semibold text-bone transition-colors hover:bg-brass-deep disabled:cursor-not-allowed disabled:opacity-45">
                {sending && <Loader2 className="size-4 animate-spin" />} {sending ? "Agendando…" : slot ? "Agendar cita" : "Elige una hora"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
