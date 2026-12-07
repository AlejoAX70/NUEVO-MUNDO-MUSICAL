/**
 * Órdenes de taller. EJEMPLO para maquetar el seguimiento: en producción esto lo entrega el panel.
 *
 * Regla de comisión: la base son solo los cargos `service`. Los cargos `shipping`
 * (ida y regreso) se trasladan a la transportadora y NO generan comisión.
 */
export type ChargeKind = "service" | "shipping";
export type ChargeStatus = "paid" | "pending" | "rejected";

export interface Charge {
  id: string;
  date: string;
  kind: ChargeKind;
  concept: string;
  detail?: string;
  amount: number;
  status: ChargeStatus;
  /** Cotización adicional: nace del diagnóstico y el cliente decide */
  isQuote?: boolean;
}

export interface OrderEvent {
  date: string;
  title: string;
  text?: string;
  done: boolean;
}

export interface WorkshopOrder {
  code: string;
  instrument: string;
  from: string;
  problem: string;
  status: string;
  events: OrderEvent[];
  charges: Charge[];
}

export const sampleOrders: WorkshopOrder[] = [
  {
    code: "NMM-T-0042",
    instrument: "Guitarra electroacústica Andina A40",
    from: "Medellín",
    problem: "Trastea entre los trastes 5 y 9 y el previo hace ruido al conectarla.",
    status: "Esperando tu respuesta",
    events: [
      { date: "12 nov", title: "Orden creada y pago recibido", text: "Calibración (precio mínimo) y envíos de ida y regreso.", done: true },
      { date: "12 nov", title: "Guía de recolección generada", text: "FedEx Ground, guía 7712 0045 8831.", done: true },
      { date: "15 nov", title: "Instrumento recibido en el taller", text: "Llegó en buen estado. Fotos de recepción en la orden.", done: true },
      { date: "17 nov", title: "Diagnóstico", text: "Trastes 6 a 8 desgastados y potenciómetro de volumen sucio. La calibración sola no lo resuelve.", done: true },
      { date: "17 nov", title: "Cotización 1 aceptada y pagada", text: "Nivelación y pulido de trastes.", done: true },
      { date: "21 nov", title: "Cotización 2 enviada", text: "Cejuela de hueso: la actual está fisurada.", done: true },
      { date: "", title: "Reparación terminada y video de prueba", done: false },
      { date: "", title: "Envío de regreso", done: false },
    ],
    charges: [
      { id: "c1", date: "12 nov", kind: "service", concept: "Calibración de guitarra", detail: "Precio mínimo del servicio", amount: 80_000, status: "paid" },
      { id: "c2", date: "12 nov", kind: "shipping", concept: "Envío al taller", detail: "FedEx Ground · Medellín → Bogotá", amount: 24_740, status: "paid" },
      { id: "c3", date: "12 nov", kind: "shipping", concept: "Envío de regreso", detail: "FedEx Ground · Bogotá → Medellín", amount: 24_740, status: "paid" },
      { id: "c4", date: "17 nov", kind: "service", concept: "Nivelación y pulido de trastes", detail: "Cotización 1", amount: 180_000, status: "paid", isQuote: true },
      { id: "c5", date: "21 nov", kind: "service", concept: "Cejuela de hueso tallada a mano", detail: "Cotización 2", amount: 65_000, status: "pending", isQuote: true },
    ],
  },
];

export function getOrder(code: string) {
  return sampleOrders.find((o) => o.code.toLowerCase() === code.trim().toLowerCase());
}
