"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Plane, Truck } from "lucide-react";
import { useState } from "react";
import { useSiteContent } from "@/components/SiteContentProvider";
import { Combobox } from "@/components/ui/Combobox";
import { Equalizer } from "@/components/ui/Equalizer";
import { CO_CITIES } from "@/lib/co-cities";
import { formatCOP } from "@/lib/format";
import { EASE } from "@/lib/motion";
import { SHIP_COUNTRIES } from "@/lib/ship-countries";
import { site } from "@/lib/site";

export interface Quote {
  carrier: string;
  service: string;
  days: string;
  total: number;
  currency: string;
}

export type ShipMode = "sede" | "nacional" | "internacional";

export interface ShippingChoice {
  mode: ShipMode;
  /** Ciudad o país desde donde sale el instrumento */
  from: string;
  inbound?: Quote;
  outbound?: Quote;
}

interface Result {
  inbound: Quote[];
  outbound: Quote[];
  sandbox: boolean;
}

const ERRORS: Record<string, string> = {
  NOT_CONFIGURED: "La cotización en línea no está activa todavía.",
  TOO_MANY: "Hiciste varias cotizaciones seguidas. Espera un minuto y vuelve a intentar.",
  INVALID: "Revisa la ciudad o el código postal.",
  POSTAL_NOT_FOUND: "No encontramos ese código postal. Revisa que corresponda al país elegido.",
  UPSTREAM: "La transportadora no respondió. Intenta de nuevo en un momento.",
};

const CITY_OPTIONS = CO_CITIES.map((c) => ({ value: c.dane, label: c.name }));
const COUNTRY_OPTIONS = SHIP_COUNTRIES.map((c) => ({ value: c.code, label: c.name }));
const MODES: [ShipMode, string][] = [
  ["sede", "Lo llevo a la sede"],
  ["nacional", "Desde Colombia"],
  ["internacional", "Desde otro país"],
];

function Leg({ title, note, quotes, picked, onPick }: { title: string; note: string; quotes: Quote[]; picked: number; onPick: (i: number) => void }) {
  return (
    <div>
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-xs text-warmgray">{note}</p>
      {quotes.length === 0 ? (
        <p className="mt-2 rounded-2xl border border-dashed border-ink/20 p-3 text-sm text-ink-soft">Ninguna transportadora dio tarifa para este trayecto.</p>
      ) : (
        <ul className="mt-2 max-h-64 space-y-1.5 overflow-y-auto pr-1">
          {quotes.map((q, i) => (
            <motion.li key={`${q.carrier}-${q.service}`} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, delay: i * 0.05, ease: EASE }}>
              <label className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition-colors ${picked === i ? "border-ink bg-bone" : "border-ink/10 bg-bone/60 hover:border-ink/40"}`}>
                <input type="radio" checked={picked === i} onChange={() => onPick(i)} className="size-4 shrink-0 cursor-pointer accent-[var(--color-brass-deep)]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{q.carrier}</span>
                  <span className="block truncate text-xs text-warmgray">
                    {q.service} · {q.days}
                  </span>
                </span>
                <span className="font-serif text-base font-semibold tabular-nums">{formatCOP(q.total)}</span>
              </label>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Cómo llega el instrumento al taller: en persona, o por transportadora (Envia.com)
 * desde Colombia o desde otro país. Todo en pesos. Avisa la elección con `onChange`.
 */
export function ShippingQuote({ instrument, onChange }: { instrument: string; onChange: (choice: ShippingChoice | null) => void }) {
  const [mode, setMode] = useState<ShipMode>("sede");
  const [city, setCity] = useState("05001000");
  const [country, setCountry] = useState<string>(SHIP_COUNTRIES[0].code);
  const [postalCode, setPostalCode] = useState("");
  const [value, setValue] = useState("1200000");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [pick, setPick] = useState({ inbound: 0, outbound: 0 });

  const national = mode === "nacional";
  const countryInfo = SHIP_COUNTRIES.find((c) => c.code === country)!;
  const from = national ? (CO_CITIES.find((c) => c.dane === city)?.name ?? "") : countryInfo.name;
  const { contact } = useSiteContent();
  const workshopCity = CO_CITIES.find((c) => c.dane === site.workshopOrigin.city)?.name ?? "Colombia";

  const emit = (r: Result, p: { inbound: number; outbound: number }) =>
    onChange({ mode, from, inbound: r.inbound[p.inbound], outbound: r.outbound[p.outbound] });

  const changeMode = (next: ShipMode) => {
    setMode(next);
    setResult(null);
    setError(null);
    onChange(next === "sede" ? { mode: "sede", from: "sede" } : null);
  };

  /** Cambiar el origen invalida la cotización anterior */
  const reset = () => {
    setResult(null);
    onChange(null);
  };

  const quote = async () => {
    if (!national && !postalCode.trim()) {
      setError(ERRORS.INVALID);
      return;
    }
    setLoading(true);
    setError(null);
    reset();
    try {
      const res = await fetch("/api/envios/cotizar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(national ? { country: "CO", city, instrument, declaredValue: Number(value) } : { country, postalCode, instrument, declaredValue: Number(value) }),
      });
      const json = await res.json();
      if (!res.ok) setError(ERRORS[json.code] ?? ERRORS.UPSTREAM);
      else {
        const p = { inbound: 0, outbound: 0 };
        setResult(json);
        setPick(p);
        emit(json, p);
      }
    } catch {
      setError(ERRORS.UPSTREAM);
    } finally {
      setLoading(false);
    }
  };

  const choose = (leg: "inbound" | "outbound", i: number) => {
    const p = { ...pick, [leg]: i };
    setPick(p);
    if (result) emit(result, p);
  };

  const input = "mt-1.5 w-full rounded-2xl border border-ink/15 bg-bone px-4 py-3 text-base text-ink focus:border-brass-deep focus:outline-none";

  return (
    <div>
      <div role="tablist" aria-label="¿Cómo nos llega?" className="grid grid-cols-3 gap-1 rounded-3xl bg-bone p-1 sm:rounded-full">
        {MODES.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => changeMode(id)}
            className={`min-h-11 cursor-pointer rounded-full px-2 text-[0.8rem] leading-tight font-semibold transition-colors duration-300 sm:text-sm ${mode === id ? "bg-ink text-bone" : "text-ink-soft hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "sede" ? (
        <p className="mt-4 rounded-2xl bg-bone p-4 text-sm leading-relaxed text-ink-soft">
          Lo dejas y lo recoges en {[contact.address, contact.city].filter(Boolean).join(", ")}. Sin costo de envío.
        </p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {national ? (
            <div className="text-sm font-medium">
              ¿Desde qué ciudad?
              <Combobox
                options={CITY_OPTIONS}
                value={city}
                onChange={(v) => {
                  setCity(v);
                  reset();
                }}
                placeholder="Escribe tu ciudad"
                emptyText="No está en la lista. Escríbenos y la agregamos."
              />
            </div>
          ) : (
            <>
              <div className="text-sm font-medium">
                ¿Desde qué país?
                <Combobox
                  options={COUNTRY_OPTIONS}
                  value={country}
                  onChange={(v) => {
                    setCountry(v);
                    reset();
                  }}
                  placeholder="Escribe tu país"
                />
              </div>
              <label className="block text-sm font-medium">
                Código postal
                <input
                  value={postalCode}
                  onChange={(e) => {
                    setPostalCode(e.target.value);
                    reset();
                  }}
                  placeholder={countryInfo.hint}
                  autoComplete="postal-code"
                  className={input}
                />
              </label>
            </>
          )}
          <label className={`block text-sm font-medium ${national ? "" : "sm:col-span-2"}`}>
            Valor aproximado del instrumento (pesos)
            <input type="number" min={100000} max={40000000} step={50000} inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} className={input} />
          </label>
          <button
            type="button"
            onClick={quote}
            disabled={loading}
            className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border border-ink px-7 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-ink hover:text-bone disabled:cursor-wait disabled:opacity-70 sm:col-span-2"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Consultando transportadoras…
              </>
            ) : (
              <>
                {national ? <Truck className="size-4" /> : <Plane className="size-4" />} {result ? "Volver a cotizar" : "Cotizar envío"}
              </>
            )}
          </button>
        </div>
      )}

      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {error && (
            <motion.p key="error" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-2xl bg-bone p-4 text-sm text-ink-soft">
              {error}
            </motion.p>
          )}
          {result && mode !== "sede" && (
            <motion.div key="result" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="mt-5">
              {result.sandbox && (
                <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-brass/20 px-3.5 py-1.5 text-xs font-semibold text-brass-deep">
                  <Equalizer className="h-3" bars={3} /> Modo de pruebas: los valores no son tarifas reales
                </p>
              )}
              <div className="grid gap-5 lg:grid-cols-2">
                <Leg title="Ida al taller" note={`${from} → ${national ? workshopCity : "Colombia"}`} quotes={result.inbound} picked={pick.inbound} onPick={(i) => choose("inbound", i)} />
                <Leg title="Regreso a tu casa" note={`${national ? workshopCity : "Colombia"} → ${from}`} quotes={result.outbound} picked={pick.outbound} onPick={(i) => choose("outbound", i)} />
              </div>
              {!national && <p className="mt-3 text-xs leading-relaxed text-warmgray">No incluye impuestos ni trámites de aduana, que dependen de cada país. Los revisamos contigo antes de que envíes nada.</p>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
