import { NextResponse } from "next/server";
import { enviaReady, enviaSandbox, locate, PACKAGES, quoteRepair, type PackageKey } from "@/lib/envia";
import { CO_CITIES } from "@/lib/co-cities";
import { SHIP_COUNTRIES } from "@/lib/ship-countries";

/** Tope sencillo por IP para que nadie use la cotización como API gratis */
const hits = new Map<string, number[]>();
const LIMIT = 8;
const WINDOW = 60_000;

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

export async function POST(req: Request) {
  if (!enviaReady()) return NextResponse.json({ code: "NOT_CONFIGURED" }, { status: 503 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (limited(ip)) return NextResponse.json({ code: "TOO_MANY" }, { status: 429 });

  const body = await req.json().catch(() => null);
  const country = String(body?.country ?? "").toUpperCase();
  const postalCode = String(body?.postalCode ?? "").trim();
  const instrument = String(body?.instrument ?? "") as PackageKey;
  if (!(instrument in PACKAGES)) return NextResponse.json({ code: "INVALID" }, { status: 400 });

  let place;
  // Valor declarado siempre en pesos, igual que la cotización
  const declaredValue = Math.min(Math.max(Number(body?.declaredValue) || 1_000_000, 100_000), 40_000_000);
  if (country === "CO") {
    // Nacional: la ciudad llega como código DANE de la lista
    const city = CO_CITIES.find((c) => c.dane === String(body?.city ?? ""));
    if (!city) return NextResponse.json({ code: "INVALID" }, { status: 400 });
    place = { country, state: city.state, city: city.dane, postalCode: city.dane };
  } else {
    if (!SHIP_COUNTRIES.some((c) => c.code === country) || !/^[A-Za-z0-9 -]{3,10}$/.test(postalCode)) {
      return NextResponse.json({ code: "INVALID" }, { status: 400 });
    }
    place = await locate(country, postalCode).catch(() => null);
    if (!place) return NextResponse.json({ code: "POSTAL_NOT_FOUND" }, { status: 404 });
  }

  try {
    const { inbound, outbound } = await quoteRepair(place, instrument, declaredValue);
    return NextResponse.json({ inbound, outbound, sandbox: enviaSandbox() });
  } catch {
    return NextResponse.json({ code: "UPSTREAM" }, { status: 502 });
  }
}
