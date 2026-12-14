"use client";

import { MapPin, ShoppingBag, Video } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCart, type WorkshopLine } from "@/components/cart/CartProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { useSiteContent } from "@/components/SiteContentProvider";
import { workshopServicesWithTexts } from "@/lib/cms/workshop-texts";
import { formatCOP } from "@/lib/format";
import { SHIP_INSTRUMENTS } from "@/lib/ship-countries";
import { DIAGNOSIS_ID, DIAGNOSIS_VIRTUAL_PRICE, workshopServices } from "@/lib/workshop";
import { ShippingQuote, type ShippingChoice } from "./ShippingQuote";
import { MEET_BOOKING_EVENT, VIRTUAL_DIAGNOSIS_EVENT } from "./VirtualDiagnosisButton";

/**
 * Arma la orden de taller y la manda al carrito: precio mínimo del servicio + envíos.
 * Se paga en la página; lo que resulte del diagnóstico llega después como cotización a la orden.
 */
export function WorkshopOrderBuilder() {
  const { setWorkshop } = useCart();
  const { c, contact } = useSiteContent();
  // Nombres del panel; precios y reglas, del código
  const services = useMemo(() => workshopServicesWithTexts(c), [c]);
  const [serviceId, setServiceId] = useState(workshopServices[0].id);
  const [instrument, setInstrument] = useState<string>(SHIP_INSTRUMENTS[0].id);
  const [model, setModel] = useState("");
  const [problem, setProblem] = useState("");
  const [shipping, setShipping] = useState<ShippingChoice | null>({ mode: "sede", from: "sede" });

  // Con la agenda conectada el diagnóstico virtual no pasa por la orden: se agenda en el calendario
  const { meet, connected } = useCatalog();
  const [diagMode, setDiagMode] = useState<"sede" | "virtual">("sede");
  const [meetDate, setMeetDate] = useState("");
  const [meetTime, setMeetTime] = useState("");

  // `/taller?servicio=<id>#solicitud` (p. ej. desde la franja de pre-amplificación del catálogo)
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("servicio");
    if (wanted && services.some((x) => x.id === wanted)) setServiceId(wanted);
  }, []);

  // El botón «Agendar diagnóstico virtual» de la página deja esa opción elegida
  useEffect(() => {
    const pick = () => {
      setServiceId(DIAGNOSIS_ID);
      setDiagMode("virtual");
    };
    window.addEventListener(VIRTUAL_DIAGNOSIS_EVENT, pick);
    return () => window.removeEventListener(VIRTUAL_DIAGNOSIS_EVENT, pick);
  }, []);

  const service = services.find((s) => s.id === serviceId)!;
  const instrumentLabel = SHIP_INSTRUMENTS.find((i) => i.id === instrument)!.label;
  const isDiagnosis = service.id === DIAGNOSIS_ID;
  const virtual = isDiagnosis && diagMode === "virtual";
  // Sin transportadora: diagnóstico (sede o videollamada) y servicios solo presenciales
  const noCourier = isDiagnosis || !!service.inPersonOnly;

  const pickService = (id: string) => {
    setServiceId(id);
    // El cotizador se vuelve a montar en «sede» al cambiar de servicio
    setShipping({ mode: "sede", from: "sede" });
  };

  const lines: WorkshopLine[] = [];
  if (isDiagnosis) {
    lines.push(
      virtual
        ? { kind: "service", title: "Diagnóstico virtual", detail: "Videollamada por Meet · se abona a la reparación", amount: DIAGNOSIS_VIRTUAL_PRICE }
        : { kind: "service", title: "Diagnóstico en la sede", detail: "Lo revisamos contigo", amount: 0 }
    );
  } else if (service.min === null) {
    lines.push({ kind: "service", title: service.name, detail: "Te lo cotizamos al revisar el instrumento", amount: 0, quoted: true });
  } else {
    lines.push({ kind: "service", title: service.name, detail: service.from ? "Precio mínimo del servicio" : "Precio del servicio", amount: service.min });
  }
  if (noCourier) {
    if (!virtual) lines.push({ kind: "shipping", title: "Entrega y recogida en la sede", detail: "Lo llevas y lo recoges tú", amount: 0 });
  } else if (shipping?.mode === "sede") {
    lines.push({ kind: "shipping", title: "Entrega y recogida en la sede", detail: "Lo llevas y lo recoges tú", amount: 0 });
  } else if (shipping) {
    if (shipping.inbound) lines.push({ kind: "shipping", title: "Envío al taller", detail: `${shipping.inbound.carrier} · ${shipping.inbound.service}`, amount: shipping.inbound.total });
    if (shipping.outbound) lines.push({ kind: "shipping", title: "Envío de regreso", detail: `${shipping.outbound.carrier} · ${shipping.outbound.service}`, amount: shipping.outbound.total });
  }
  const total = lines.reduce((n, l) => n + l.amount, 0);
  // Por transportadora hacen falta los dos trayectos para poder pagar
  const ready = !(virtual && meet) && (noCourier || (!!shipping && (shipping.mode === "sede" || (!!shipping.inbound && !!shipping.outbound))));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    setWorkshop({ serviceId: virtual ? `${serviceId}-virtual` : serviceId, instrument: [instrumentLabel, model.trim()].filter(Boolean).join(" · "), model: model.trim(), problem: problem.trim(), lines });
  };

  const input = "mt-1.5 w-full rounded-2xl border border-ink/15 bg-bone px-4 py-3 text-base text-ink placeholder:text-warmgray/70 focus:border-brass-deep focus:outline-none";
  const step = "flex items-center gap-3 font-serif text-xl font-semibold";
  const num = "flex size-8 shrink-0 items-center justify-center rounded-full bg-ink font-sans text-sm font-semibold text-brass-soft";

  return (
    <form onSubmit={onSubmit} className="space-y-9 rounded-3xl bg-cream p-6 sm:p-9">
      <fieldset>
        <legend className={step}>
          <span className={num}>1</span> ¿Qué necesita?
        </legend>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {services.map((s) => (
            <label key={s.id} className={`flex cursor-pointer items-start justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${serviceId === s.id ? "border-ink bg-bone" : "border-ink/10 bg-bone/60 hover:border-ink/40"}`}>
              <input type="radio" name="servicio" checked={serviceId === s.id} onChange={() => pickService(s.id)} className="sr-only" />
              <span className="text-sm font-semibold leading-snug">{s.name}</span>
              <span className="shrink-0 text-right leading-tight">
                {s.id === DIAGNOSIS_ID ? (
                  <span className="text-xs font-semibold text-warmgray">Gratis en la sede</span>
                ) : s.min === null ? (
                  <span className="text-xs font-semibold text-warmgray">Se cotiza</span>
                ) : (
                  <>
                    {s.from && <span className="block text-[0.65rem] text-warmgray">desde</span>}
                    <span className="font-serif text-base font-semibold tabular-nums">{formatCOP(s.min)}</span>
                  </>
                )}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">{service.text}</p>
      </fieldset>

      <fieldset>
        <legend className={step}>
          <span className={num}>2</span> Tu instrumento
        </legend>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Instrumento
            <select
              value={instrument}
              onChange={(e) => {
                setInstrument(e.target.value);
                // La caja cambia con el instrumento: hay que volver a cotizar el envío
                setShipping((s) => (s?.mode === "sede" ? s : null));
              }}
              className={`${input} cursor-pointer`}
            >
              {SHIP_INSTRUMENTS.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Marca y modelo
            <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Si lo sabes" className={input} />
          </label>
          <label className="block text-sm font-medium sm:col-span-2">
            ¿Qué le pasa?
            <textarea required rows={3} value={problem} onChange={(e) => setProblem(e.target.value)} placeholder="Trastea en el traste 5, no afina, hace ruido al conectarlo…" className={input} />
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend className={step}>
          <span className={num}>3</span> {isDiagnosis ? "¿Cómo lo revisamos?" : "¿Cómo nos llega?"}
        </legend>
        <div className="mt-4">
          {isDiagnosis ? (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  { id: "sede" as const, Icon: MapPin, title: "En la sede", price: "Gratis", text: `Lo traes a ${contact.address}.` },
                  { id: "virtual" as const, Icon: Video, title: "Virtual, por Meet", price: formatCOP(DIAGNOSIS_VIRTUAL_PRICE), text: "Nos lo muestras por videollamada." },
                ].map(({ id, Icon, title, price, text }) => (
                  <label key={id} className={`flex cursor-pointer gap-3 rounded-2xl border p-4 transition-colors ${diagMode === id ? "border-ink bg-bone" : "border-ink/10 bg-bone/60 hover:border-ink/40"}`}>
                    <input type="radio" name="diagnostico" checked={diagMode === id} onChange={() => setDiagMode(id)} className="sr-only" />
                    <Icon className="mt-0.5 size-5 shrink-0 text-brass-deep" />
                    <span className="flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="text-sm font-semibold">{title}</span>
                        <span className="font-serif text-base font-semibold tabular-nums">{price}</span>
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-warmgray">{text}</span>
                    </span>
                  </label>
                ))}
              </div>
              {virtual && meet && (
                <div className="mt-4 rounded-2xl border border-ink/10 bg-bone p-4">
                  <p className="text-sm leading-relaxed text-ink-soft">La videollamada se agenda en el calendario del taller, con los horarios libres de hoy en adelante.</p>
                  <button type="button" onClick={() => window.dispatchEvent(new CustomEvent(MEET_BOOKING_EVENT))} className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-bone transition-colors hover:bg-brass-deep">
                    <Video className="size-4" /> Elegir día y hora
                  </button>
                </div>
              )}
              {virtual && !meet && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium">
                    ¿Qué día te queda bien?
                    <input type="date" required value={meetDate} onChange={(e) => setMeetDate(e.target.value)} className={input} />
                  </label>
                  <label className="block text-sm font-medium">
                    ¿A qué hora?
                    <input type="time" required value={meetTime} onChange={(e) => setMeetTime(e.target.value)} className={input} />
                  </label>
                  <p className="text-xs leading-relaxed text-warmgray sm:col-span-2">Después de pagar te confirmamos la hora y te enviamos el enlace de Meet.</p>
                </div>
              )}
            </>
          ) : service.inPersonOnly ? (
            <p className="flex gap-3 rounded-2xl border border-ink/10 bg-bone p-4 text-sm leading-relaxed text-ink-soft">
              <MapPin className="mt-0.5 size-5 shrink-0 text-brass-deep" />
              <span>
                Este servicio es solo presencial: lo traes y lo recoges en {[contact.address, contact.city].filter(Boolean).join(", ")}.
              </span>
            </p>
          ) : (
            <ShippingQuote key={`${serviceId}-${instrument}`} instrument={instrument} onChange={setShipping} />
          )}
        </div>
      </fieldset>

      <div className="rounded-3xl bg-night p-5 text-bone sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass-soft">{connected ? "Valor de tu orden" : "Lo que pagas hoy"}</p>
        <ul className="mt-3 space-y-2 text-sm">
          {lines.map((l) => (
            <li key={l.title} className="flex items-start justify-between gap-4">
              <span>
                {l.title}
                <span className="block text-xs text-bone/50">{l.detail}</span>
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{l.quoted ? "Se cotiza" : l.amount === 0 ? "Sin costo" : formatCOP(l.amount)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-bone/15 pt-4">
          <p className="font-serif text-3xl font-semibold tabular-nums">{formatCOP(total)}</p>
          <button
            type="submit"
            disabled={!ready}
            className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-brass px-6 text-sm font-semibold text-night transition-colors duration-300 hover:bg-brass-soft disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ShoppingBag className="size-4" /> Añadir al pedido
          </button>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-bone/55">
          {virtual
            ? "Lo que pagas por el diagnóstico virtual se abona a la reparación."
            : ready
            ? "Si el instrumento necesita algo más, te llega una cotización a tu orden y tú decides si la aceptas."
            : "Cotiza el envío y elige una opción de ida y una de regreso para continuar."}
        </p>
      </div>
    </form>
  );
}
