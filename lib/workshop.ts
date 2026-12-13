/** Taller: servicios y precios entregados por el cliente. Los pasos siguen siendo de EJEMPLO. */
export const workshopSteps = [
  { title: "Pides el servicio aquí", text: "Eliges qué necesita, cómo nos llega y pagas el precio mínimo en la página." },
  { title: "Lo recibimos y lo revisamos", text: "Lo trae la transportadora o lo dejas en la sede. Un técnico lo diagnostica." },
  { title: "Si necesita algo más, te cotizamos", text: "Cada trabajo adicional llega como una cotización a tu orden. Tú decides si la aceptas." },
  { title: "Vuelve a casa sonando bien", text: "Lo probamos, te mandamos el video y sale de regreso. Todo queda en el historial de la orden." },
];

export interface WorkshopService {
  id: string;
  name: string;
  text: string;
  /** Lo que se paga al pedir el servicio. `null` = aún sin precio: se cotiza al revisar el instrumento. */
  min: number | null;
  /** `true` = «desde»: precio mínimo. `false` = precio fijo. */
  from?: boolean;
  /** No se recibe por transportadora: solo en la sede */
  inPersonOnly?: boolean;
  /** Foto del servicio (ruta dentro de `public/`, p. ej. "/taller/calibracion.jpg"), horizontal */
  photo?: string;
  /** Video del servicio (ruta dentro de `public/` o dirección de un .mp4). La foto hace de portada. */
  video?: string;
}

/** Diagnóstico: gratis en la sede; por videollamada (Meet) tiene costo y se abona a la reparación. */
export const DIAGNOSIS_ID = "diagnostico";
export const DIAGNOSIS_VIRTUAL_PRICE = 20_000;

export const workshopServices: WorkshopService[] = [
  { id: DIAGNOSIS_ID, name: "Diagnóstico", text: "No sabes qué le pasa: lo revisamos y te decimos qué necesita. Gratis si lo traes a la sede; por videollamada cuesta $20.000 y se abona a la reparación.", min: DIAGNOSIS_VIRTUAL_PRICE },
  { id: "cuerdas", name: "Cambio de cuerdas", text: "Instalamos las cuerdas que elijas y lo dejamos afinado. Solo en la sede.", min: null, inPersonOnly: true },
  { id: "electronica", name: "Electrónica", text: "Pastillas, potenciómetros y salidas.", min: null },
  { id: "preamplificacion", name: "Pre-amplificación", text: "Convierte tu instrumento acústico en electroacústico y hazte escuchar.", min: 200_000, from: true },
  { id: "calibracion-basica", name: "Calibración básica", text: "Calibración, nivelación de trastes (sin pulido), limpieza general e hidratación del diapasón.", min: 120_000, from: true },
  { id: "calibracion-pro", name: "Calibración Pro", text: "Todo lo de la básica, más polichado y pulido de trastes.", min: 200_000, from: true },
  { id: "violin", name: "Puesta a punto de violín", text: "Lo dejamos listo para tocar.", min: 60_000 },
  { id: "apantallado", name: "Apantallado", text: "Blindaje de la electrónica para quitar zumbidos y ruido.", min: 80_000, from: true },
  { id: "pintura", name: "Pintura", text: "Acabado nuevo para tu instrumento.", min: null },
  { id: "restauracion", name: "Restauración de acústicos", text: "Devolvemos a la vida instrumentos acústicos golpeados o guardados por años.", min: null },
];

/**
 * Micrófonos para la pre-amplificación (EJEMPLO: nombres y precios inventados; se cambian por
 * los que el taller tenga disponibles). El precio del servicio depende del micrófono.
 * `photo`: ruta dentro de `public/` (p. ej. "/taller/micros/piezo.jpg"), foto cuadrada.
 * Sin foto queda el recuadro reservado, así la franja no cambia de tamaño al ponerla.
 */
export interface PreampMic {
  /** Con la tienda conectada: producto y variante del micrófono en el backend */
  productId?: string;
  variantId?: string;
  id: string;
  name: string;
  text: string;
  price: number;
  photo?: string;
}

export const PREAMP_SERVICE_ID = "preamplificacion";

/**
 * A qué instrumentos se les ofrece al comprarlos: cuerdas acústicas que aún no traen
 * micrófono (no las electroacústicas).
 */
export function canPreamp(p: { family: string; type: string }) {
  return p.family === "cuerdas" && !/electroac/i.test(p.type);
}

export function getPreampMic(id?: string) {
  return id ? preampMics.find((m) => m.id === id) : undefined;
}

export const preampMics: PreampMic[] = [
  { id: "piezo", name: "Piezo pasivo", text: "Bajo el puente, sin pilas.", price: 200_000 },
  { id: "preamp-eq", name: "Preamp con ecualizador", text: "Con afinador y control de tono.", price: 280_000 },
  { id: "doble", name: "Doble sistema", text: "Piezo y micrófono interno.", price: 420_000 },
];
