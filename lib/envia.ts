import { site } from "./site";

/**
 * Envia.com: SOLO cotización (`/ship/rate/`), que no descuenta saldo.
 * Generar guías, recolecciones y cancelaciones no se llaman desde el sitio.
 * El token vive en el servidor (`ENVIA_API_TOKEN`) y nunca llega al navegador.
 */
const API = process.env.ENVIA_API_URL ?? "https://api-test.envia.com";
const QUERIES = process.env.ENVIA_QUERIES_URL ?? "https://queries-test.envia.com";
const GEOCODES = "https://geocodes.envia.com";
const TOKEN = process.env.ENVIA_API_TOKEN;

/** Transportadoras que se consultan, si Envia las ofrece para el país de origen */
const CARRIERS_INTL = ["dhl", "fedex", "ups", "ups2"];
// Coordinadora no ofrece cotización por la API de Envia
const CARRIERS_CO = ["serviEntrega", "interRapidisimo", "tcc", "envia", "saferbo", "redServi", "fedex", "dhl"];
/** Nombre que ve la persona */
const CARRIER_LABEL: Record<string, string> = {
  serviEntrega: "Servientrega",
  interRapidisimo: "Interrapidísimo",
  tcc: "TCC",
  envia: "Envía",
  saferbo: "Saferbo",
  redServi: "Redservi",
  fedex: "FedEx",
  dhl: "DHL",
  ups: "UPS",
  ups2: "UPS",
};
/** Una transportadora lenta no debe frenar a las demás */
const CARRIER_TIMEOUT = 6_000;
/** Servicios que no aplican a una caja con un instrumento: documentos, contra entrega y entrega en oficina */
const SKIP_SERVICE = /recaudo|contrapago|contra entrega|documento|mensajer|oficina/i;

export const enviaSandbox = () => API.includes("-test") && QUERIES.includes("-test");
/**
 * Candado de la versión de muestra: solo se habla con el entorno de PRUEBAS de Envia.
 * Con una URL de producción la cotización se apaga, salvo que se active a propósito
 * con `ENVIA_ALLOW_LIVE=1`.
 */
export const enviaReady = () => !!TOKEN && (enviaSandbox() || process.env.ENVIA_ALLOW_LIVE === "1");

/** Caja estimada por tipo de instrumento (cm y kg). EJEMPLO: ajustar con el taller. */
export const PACKAGES = {
  guitarra: { label: "Guitarra o bajo", length: 110, width: 45, height: 18, weight: 6 },
  ukulele: { label: "Ukulele", length: 70, width: 28, height: 14, weight: 2 },
  violin: { label: "Violín o viola", length: 85, width: 30, height: 18, weight: 3 },
  saxofon: { label: "Saxofón", length: 75, width: 35, height: 25, weight: 7 },
  trompeta: { label: "Trompeta", length: 60, width: 30, height: 22, weight: 4 },
  acordeon: { label: "Acordeón", length: 50, width: 45, height: 35, weight: 9 },
  teclado: { label: "Teclado", length: 105, width: 40, height: 18, weight: 8 },
} as const;

export type PackageKey = keyof typeof PACKAGES;

interface Address {
  name: string;
  company: string;
  email: string;
  phone: string;
  street: string;
  number: string;
  district: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface Place {
  country: string;
  state: string;
  city: string;
  postalCode: string;
}

export interface Quote {
  carrier: string;
  service: string;
  days: string;
  total: number;
  currency: string;
}

const workshop: Address = {
  name: site.name,
  company: site.name,
  email: site.email,
  phone: site.whatsapp,
  street: site.store.address,
  number: "",
  district: "",
  ...site.workshopOrigin,
};

/** Código postal → ciudad y estado. En Colombia Envia identifica la ciudad por su código DANE. */
export async function locate(country: string, postalCode: string): Promise<Place | null> {
  const res = await fetch(`${GEOCODES}/zipcode/${country}/${encodeURIComponent(postalCode)}`, { next: { revalidate: 86400 } });
  if (!res.ok) return null;
  const hit = (await res.json().catch(() => null))?.[0];
  if (!hit) return null;
  const dane = hit.info?.stat_8digit as string | undefined;
  return {
    country,
    state: hit.state?.code?.["2digit"] ?? hit.state?.code?.["3digit"] ?? "",
    city: country === "CO" && dane ? dane : hit.locality,
    postalCode: country === "CO" && dane ? dane : postalCode,
  };
}

async function carriersFor(country: string, international: boolean): Promise<string[]> {
  const res = await fetch(`${QUERIES}/available-carrier/${country}/${international ? 1 : 0}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
    next: { revalidate: 3600 },
  });
  if (!res.ok) return [];
  const names: string[] = ((await res.json().catch(() => null))?.data ?? []).map((c: { name: string }) => c.name);
  return (international ? CARRIERS_INTL : CARRIERS_CO).filter((c) => names.includes(c));
}

async function rate(origin: Address, destination: Address, pkg: PackageKey, declaredValue: number, carrier: string, currency: string): Promise<Quote[]> {
  const p = PACKAGES[pkg];
  const res = await fetch(`${API}/ship/rate/`, {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(CARRIER_TIMEOUT),
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      origin,
      destination,
      packages: [
        {
          content: `${p.label} para reparación`,
          amount: 1,
          type: "box",
          dimensions: { length: p.length, width: p.width, height: p.height },
          weight: p.weight,
          insurance: 0,
          declaredValue,
          weightUnit: "KG",
          lengthUnit: "CM",
        },
      ],
      shipment: { carrier, type: 1 },
      settings: { currency },
    }),
  });
  const json = await res.json().catch(() => null);
  if (json?.meta !== "rate" || !Array.isArray(json.data)) return [];
  return json.data
    .filter((r: { serviceDescription: string }) => !SKIP_SERVICE.test(r.serviceDescription))
    .map(
    (r: { carrierDescription: string; serviceDescription: string; deliveryEstimate: string; totalPrice: number; currency: string }): Quote => ({
      carrier: CARRIER_LABEL[carrier] ?? r.carrierDescription,
      service: r.serviceDescription,
      days: r.deliveryEstimate,
      total: Math.round(r.totalPrice),
      currency: r.currency,
    })
  );
}

async function leg(origin: Address, destination: Address, pkg: PackageKey, declaredValue: number): Promise<Quote[]> {
  const international = origin.country !== destination.country;
  const carriers = await carriersFor(origin.country, international);
  // Todo se cotiza en pesos: es la moneda en que cobra Wompi
  const currency = "COP";
  const all = await Promise.all(carriers.map((c) => rate(origin, destination, pkg, declaredValue, c, currency).catch(() => [])));
  // Las dos opciones más baratas de cada transportadora, para que la lista sea variada
  return all
    .flatMap((quotes) => quotes.sort((a, b) => a.total - b.total).slice(0, 2))
    .sort((a, b) => a.total - b.total)
    .slice(0, 6);
}

/** Cotiza los dos trayectos de una reparación: del cliente al taller y de vuelta. */
export async function quoteRepair(place: Place, pkg: PackageKey, declaredValue: number) {
  const customer: Address = {
    name: "Cliente",
    company: "",
    email: "cliente@example.com",
    phone: "0000000000",
    street: "Calle 10",
    number: "20-30",
    district: "Centro",
    ...place,
  };
  const [inbound, outbound] = await Promise.all([leg(customer, workshop, pkg, declaredValue), leg(workshop, customer, pkg, declaredValue)]);
  return { inbound, outbound };
}
