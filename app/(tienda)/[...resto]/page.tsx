import { notFound } from "next/navigation";

/**
 * Cualquier dirección que no exista cae aquí y muestra el «no encontrado» de la tienda
 * (`../not-found.tsx`) con su menú y su pie. Sin esta ruta Next usaría el de la raíz, que
 * queda fuera del grupo `(tienda)` y saldría sin menú.
 */
export default function CatchAll() {
  notFound();
}
