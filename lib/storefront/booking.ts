import type { ApiAvailability, ApiBooking } from "./types";

/** Llamadas de agenda desde el navegador: pasan por el proxy, que pone la llave del negocio. */
export class BookingError extends Error {
  constructor(
    public status: number,
    public code?: string
  ) {
    super(`Agenda ${status}`);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/storefront/${path}`, { ...init, headers: { "content-type": "application/json" }, cache: "no-store" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new BookingError(res.status, typeof data?.code === "string" ? data.code : undefined);
  return data as T;
}

export const getAvailability = (serviceId: string, from: string, to: string) => call<ApiAvailability>(`availability?serviceId=${serviceId}&from=${from}&to=${to}`);

export const createBooking = (body: { serviceId: string; staffId: string; startsAt: string; customer: { fullName: string; phone: string; email?: string }; notes?: string }) =>
  call<ApiBooking>("bookings", { method: "POST", body: JSON.stringify(body) });

export const getBooking = (token: string) => call<ApiBooking>(`bookings/${token}`);
export const cancelBooking = (token: string) => call<ApiBooking>(`bookings/${token}/cancel`, { method: "POST", body: JSON.stringify({}) });

/** Celular válido: solo dígitos, espacios, guiones, paréntesis y un + inicial; entre 7 y 15 dígitos. */
export function validPhone(phone: string) {
  const digits = phone.replace(/\D/g, "").length;
  return /^\+?[0-9()\s-]+$/.test(phone.trim()) && digits >= 7 && digits <= 15;
}

/** Fecha `AAAA-MM-DD` de hoy (+ días) en la zona horaria del negocio, no en la del navegador. */
export function dateInZone(timeZone: string, addDays = 0) {
  const d = new Date(Date.now() + addDays * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

/** «lunes 14 de diciembre» a partir de `AAAA-MM-DD` (sin pasar por zonas horarias). */
export function formatDay(date: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("es-CO", { ...opts, timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** «9:00 a. m.» a partir de `HH:MM` */
export function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "a. m." : "p. m."}`;
}
