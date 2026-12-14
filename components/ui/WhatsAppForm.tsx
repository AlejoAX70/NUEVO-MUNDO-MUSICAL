"use client";

import { MessageCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useSiteContent } from "@/components/SiteContentProvider";

interface Field {
  name: string;
  label: string;
  type?: "text" | "tel" | "textarea" | "select";
  options?: string[];
  placeholder?: string;
  required?: boolean;
}

/**
 * Formulario que arma el mensaje y lo abre en WhatsApp.
 * Mientras la tienda no esté conectada al panel, nada se envía a un servidor.
 */
export function WhatsAppForm({ intro, fields, cta }: { intro: string; fields: Field[]; cta: string }) {
  const { whatsappLink } = useSiteContent();
  const [values, setValues] = useState<Record<string, string>>({});
  const set = (name: string, value: string) => setValues((v) => ({ ...v, [name]: value }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const lines = fields.filter((f) => values[f.name]?.trim()).map((f) => `${f.label}: ${values[f.name].trim()}`);
    window.open(whatsappLink([intro, ...lines].join("\n")), "_blank", "noopener,noreferrer");
  };

  const input = "mt-1.5 w-full rounded-2xl border border-ink/15 bg-bone px-4 py-3 text-base text-ink placeholder:text-warmgray/70 focus:border-brass-deep focus:outline-none";

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {fields.map((f) => (
        <label key={f.name} className="block text-sm font-medium">
          {f.label}
          {f.required && <span className="text-brass-deep"> *</span>}
          {f.type === "textarea" ? (
            <textarea required={f.required} rows={4} placeholder={f.placeholder} value={values[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} className={input} />
          ) : f.type === "select" ? (
            <select required={f.required} value={values[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} className={`${input} cursor-pointer`}>
              <option value="" disabled>
                Elige una opción
              </option>
              {f.options?.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          ) : (
            <input type={f.type ?? "text"} required={f.required} placeholder={f.placeholder} value={values[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} className={input} />
          )}
        </label>
      ))}
      <button type="submit" className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-ink px-7 text-sm font-semibold text-bone transition-colors duration-300 hover:bg-brass-deep">
        <MessageCircle className="size-4" /> {cta}
      </button>
      <p className="text-xs text-warmgray">Se abre WhatsApp con el mensaje ya escrito; tú decides si lo envías.</p>
    </form>
  );
}
