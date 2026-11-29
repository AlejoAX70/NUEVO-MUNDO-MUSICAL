/** Países desde donde se ofrece enviar un instrumento al taller. EJEMPLO: confirmar con el cliente. */
export const SHIP_COUNTRIES = [
  { code: "US", name: "Estados Unidos", hint: "33132" },
  { code: "MX", name: "México", hint: "06600" },
  { code: "ES", name: "España", hint: "28013" },
  { code: "CA", name: "Canadá", hint: "M5V 2T6" },
  { code: "CL", name: "Chile", hint: "8320000" },
  { code: "PE", name: "Perú", hint: "15074" },
  { code: "AR", name: "Argentina", hint: "1425" },
  { code: "BR", name: "Brasil", hint: "01310-100" },
] as const;

export const SHIP_INSTRUMENTS = [
  { id: "guitarra", label: "Guitarra o bajo" },
  { id: "ukulele", label: "Ukulele" },
  { id: "violin", label: "Violín o viola" },
  { id: "saxofon", label: "Saxofón" },
  { id: "trompeta", label: "Trompeta" },
  { id: "acordeon", label: "Acordeón" },
  { id: "teclado", label: "Teclado" },
] as const;
