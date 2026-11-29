/** Taller: servicios, precios mínimos y pasos de EJEMPLO */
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
  /** Precio mínimo: lo que se paga al pedir el servicio. Lo demás se cotiza aparte. */
  min: number;
  time: string;
}

export const workshopServices: WorkshopService[] = [
  { id: "diagnostico", name: "Diagnóstico", text: "No sabes qué le pasa: lo revisamos y te decimos qué necesita. Se abona a la reparación.", min: 40_000, time: "2 días hábiles" },
  { id: "calibracion", name: "Calibración de guitarra o bajo", text: "Altura de cuerdas, alma, octavación y limpieza de diapasón.", min: 80_000, time: "2 días hábiles" },
  { id: "cuerdas", name: "Cambio de cuerdas y limpieza", text: "Instalamos las cuerdas que elijas y dejamos el instrumento afinado.", min: 25_000, time: "Mismo día" },
  { id: "trastes", name: "Nivelación y pulido de trastes", text: "Para cuando trastea o las notas se apagan en ciertas zonas.", min: 180_000, time: "5 días hábiles" },
  { id: "electronica", name: "Electrónica", text: "Pastillas, potenciómetros, salidas y previos de electroacústica.", min: 60_000, time: "3 días hábiles" },
  { id: "vientos", name: "Mantenimiento de vientos", text: "Zapatillas, corchos, limpieza interna y ajuste de llaves o pistones.", min: 150_000, time: "5 días hábiles" },
  { id: "acordeon", name: "Afinación de acordeón", text: "Revisión de lengüetas, fuelle y afinación completa.", min: 320_000, time: "8 días hábiles" },
  { id: "violin", name: "Montaje de violín", text: "Puente, alma, cejuela y cuerdas a la altura correcta.", min: 90_000, time: "3 días hábiles" },
];
