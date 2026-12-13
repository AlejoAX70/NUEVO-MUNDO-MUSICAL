"use client";

import { CircleCheck, Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useCatalog } from "@/components/CatalogProvider";
import { WhatsAppForm } from "@/components/ui/WhatsAppForm";
import { validPhone } from "@/lib/storefront/booking";

/** Motivo que ve la persona → tipo de solicitud del panel («Mensajes») */
const REASONS = [
  { label: "Elegir un instrumento", type: "INQUIRY" },
  { label: "Un pedido que ya hice", type: "INQUIRY" },
  { label: "Taller y reparaciones", type: "INQUIRY" },
  { label: "Cotización para institución", type: "INQUIRY" },
  { label: "Tengo un reclamo", type: "CLAIM" },
  { label: "Otro", type: "OTHER" },
] as const;

/**
 * Formulario de contacto. Con la tienda conectada el mensaje llega a la bandeja «Mensajes»
 * del panel; sin conectar (maqueta) se arma y se abre en WhatsApp.
 */
export function ContactForm() {
  const { connected } = useCatalog();
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  if (!connected) {
    return (
      <WhatsAppForm
        intro="Hola, les escribo desde la página."
        cta="Enviar por WhatsApp"
        fields={[
          { name: "nombre", label: "Tu nombre", required: true },
          { name: "motivo", label: "¿En qué te ayudamos?", type: "select", required: true, options: REASONS.map((r) => r.label) },
          { name: "mensaje", label: "Mensaje", type: "textarea", required: true },
        ]}
      />
    );
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-3xl bg-bone p-7 text-center">
        <CircleCheck className="mx-auto size-10 text-ok" />
        <p className="mt-4 font-serif text-2xl font-semibold">Recibimos tu mensaje</p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">Te respondemos al correo o al celular que dejaste, en horario de la sede.</p>
        <button type="button" onClick={() => setState("idle")} className="mt-6 inline-flex min-h-11 cursor-pointer items-center rounded-full border border-ink/25 px-5 text-sm font-semibold transition-colors hover:border-brass-deep hover:text-brass-deep">
          Enviar otro mensaje
        </button>
      </div>
    );
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const v = (name: string) => String(f.get(name) ?? "").trim();
    const reason = REASONS.find((r) => r.label === v("reason")) ?? REASONS[REASONS.length - 1];
    if (v("phone") && !validPhone(v("phone"))) {
      setError("Revisa el celular: solo números, entre 7 y 15 dígitos.");
      return;
    }
    setError(null);
    setState("sending");
    try {
      const res = await fetch("/api/storefront/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fullName: v("fullName"), email: v("email"), ...(v("phone") ? { phone: v("phone") } : {}), requestType: reason.type, subject: reason.label, message: v("message") }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const detail = Array.isArray(data.message) ? data.message.find((m: string) => /^(El|La) /.test(m)) : null;
        setError(res.status === 429 ? "Recibimos varios mensajes seguidos. Espera un minuto e intenta de nuevo." : (detail ?? "No pudimos enviar tu mensaje. Intenta de nuevo."));
        setState("idle");
        return;
      }
      form.reset();
      setState("sent");
    } catch {
      setError("No pudimos conectar. Revisa tu internet e intenta de nuevo.");
      setState("idle");
    }
  };

  const input = "mt-1.5 w-full rounded-2xl border border-ink/15 bg-bone px-4 py-3 text-base text-ink placeholder:text-warmgray/70 focus:border-brass-deep focus:outline-none";
  const star = <span className="text-brass-deep"> *</span>;

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <label className="block text-sm font-medium">
        Tu nombre{star}
        <input name="fullName" required maxLength={120} autoComplete="name" className={input} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Correo{star}
          <input name="email" type="email" required maxLength={120} autoComplete="email" className={input} />
        </label>
        <label className="block text-sm font-medium">
          Celular
          <input name="phone" type="tel" inputMode="tel" maxLength={20} autoComplete="tel" className={input} />
        </label>
      </div>
      <label className="block text-sm font-medium">
        ¿En qué te ayudamos?{star}
        <select name="reason" required defaultValue="" className={`${input} cursor-pointer`}>
          <option value="" disabled>
            Elige una opción
          </option>
          {REASONS.map((r) => (
            <option key={r.label}>{r.label}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium">
        Mensaje{star}
        <textarea name="message" required minLength={10} maxLength={3000} rows={4} className={input} />
      </label>
      {error && (
        <p role="alert" className="rounded-2xl border border-[#b3402e]/30 bg-bone p-4 text-sm leading-relaxed text-[#8f2f20]">
          {error}
        </p>
      )}
      <button type="submit" disabled={state === "sending"} className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-ink px-7 text-sm font-semibold text-bone transition-colors duration-300 hover:bg-brass-deep disabled:cursor-not-allowed disabled:opacity-50">
        {state === "sending" ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} {state === "sending" ? "Enviando…" : "Enviar mensaje"}
      </button>
      <p className="text-xs text-warmgray">Usamos estos datos solo para responderte.</p>
    </form>
  );
}
