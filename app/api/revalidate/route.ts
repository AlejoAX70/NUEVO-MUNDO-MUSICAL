import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { STOREFRONT_TAG } from "@/lib/storefront/server";

/**
 * El backend llama aquí (cabecera X-Revalidate-Secret = REVALIDATE_SECRET) cada vez que
 * cambia el catálogo en el panel, para que el cambio se vea sin esperar el ISR.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return NextResponse.json({ error: "Revalidación sin configurar" }, { status: 503 });
  const given = Buffer.from(request.headers.get("x-revalidate-secret") ?? "");
  const expected = Buffer.from(secret);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  revalidateTag(STOREFRONT_TAG);
  revalidatePath("/", "layout");
  return NextResponse.json({ revalidated: true });
}
