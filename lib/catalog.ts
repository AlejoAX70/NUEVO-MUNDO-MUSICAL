/**
 * Catálogo de EJEMPLO. Marcas, productos, precios y existencias son inventados
 * para maquetar; se reemplazan por el catálogo real (Storefront API) al conectar la tienda.
 */

export type ArtKey =
  | "acustica"
  | "electrica"
  | "bajo"
  | "ukulele"
  | "teclado"
  | "bateria"
  | "congas"
  | "acordeon"
  | "violin"
  | "saxofon"
  | "trompeta"
  | "microfono"
  | "amplificador"
  | "audifonos"
  | "cuerdas"
  | "estuche";

export type Level = "principiante" | "intermedio" | "profesional";

export const LEVELS: { id: Level; label: string }[] = [
  { id: "principiante", label: "Principiante" },
  { id: "intermedio", label: "Intermedio" },
  { id: "profesional", label: "Profesional" },
];

export interface Family {
  id: string;
  label: string;
  short: string;
  art: ArtKey;
  blurb: string;
  /** Cómo elegir: texto de guía al pie del listado */
  guide: string;
}

export const families: Family[] = [
  {
    id: "guitarras",
    label: "Guitarras y bajos",
    short: "Guitarras",
    art: "acustica",
    blurb: "Acústicas, electroacústicas, eléctricas, bajos y ukuleles.",
    guide:
      "Para empezar, una guitarra de cuerdas de nylon es más amable con los dedos. Si vas a tocar con banda o quieres amplificarte, mira las electroacústicas. En eléctricas, fíjate en el tipo de pastillas: las simples suenan brillantes y las dobles, más gruesas.",
  },
  {
    id: "teclados",
    label: "Pianos y teclados",
    short: "Teclados",
    art: "teclado",
    blurb: "Pianos digitales, teclados portátiles y controladores.",
    guide:
      "Si el objetivo es aprender piano, busca 88 teclas contrapesadas. Para acompañar, componer o llevar a ensayos, un teclado de 61 teclas sensitivas pesa menos y trae ritmos. Revisa siempre si incluye adaptador, base y pedal.",
  },
  {
    id: "percusion",
    label: "Baterías y percusión",
    short: "Percusión",
    art: "bateria",
    blurb: "Baterías acústicas y electrónicas, congas, cajones y platillos.",
    guide:
      "En apartamento, una batería electrónica con parches de malla te deja practicar con audífonos. Si tienes dónde tocar, una acústica de cinco piezas es la escuela clásica. En percusión latina, el tamaño del parche define el tono.",
  },
  {
    id: "acordeones",
    label: "Acordeones y vallenato",
    short: "Vallenato",
    art: "acordeon",
    blurb: "Acordeones diatónicos, cajas, guacharacas y accesorios.",
    guide:
      "El acordeón vallenato es diatónico de tres hileras. La afinación más común para empezar es ADG o GCF; pregúntanos por la que usa tu profesor. Caja y guacharaca completan el conjunto.",
  },
  {
    id: "vientos",
    label: "Vientos",
    short: "Vientos",
    art: "saxofon",
    blurb: "Saxofones, trompetas, clarinetes, flautas y boquillas.",
    guide:
      "El saxofón alto es el más cómodo para empezar por tamaño y peso. En trompetas, una en Si bemol con pistones de monel aguanta años de estudio. No olvides cañas, aceite y un buen estuche.",
  },
  {
    id: "cuerdas-frotadas",
    label: "Violines y cuerdas frotadas",
    short: "Violines",
    art: "violin",
    blurb: "Violines, violas y chelos en todos los tamaños.",
    guide:
      "El tamaño del violín depende del largo del brazo: 1/4 y 1/2 para niños, 3/4 para adolescentes y 4/4 para adultos. Tráelo a la sede y lo medimos contigo.",
  },
  {
    id: "audio",
    label: "Audio y amplificación",
    short: "Audio",
    art: "microfono",
    blurb: "Micrófonos, amplificadores, audífonos e interfaces.",
    guide:
      "Para cantar en vivo, un micrófono dinámico cardioide rechaza mejor el ruido. Para grabar en casa necesitas interfaz, micrófono de condensador y audífonos cerrados. El amplificador se elige por el tamaño del lugar, no solo por los vatios.",
  },
  {
    id: "accesorios",
    label: "Accesorios",
    short: "Accesorios",
    art: "cuerdas",
    blurb: "Cuerdas, estuches, afinadores, cables y soportes.",
    guide:
      "Cambia cuerdas cada dos o tres meses si tocas a diario. Un estuche rígido protege de golpes; una funda acolchada basta para moverte por la ciudad.",
  },
];

export interface Variant {
  id: string;
  name: string;
  /** Color del acabado: tiñe la ilustración y la muestra */
  hex: string;
  stock: number;
}

export interface Product {
  slug: string;
  name: string;
  /** Referencia del fabricante, aparte del nombre para que el título se lea */
  ref: string;
  brand: string;
  family: string;
  type: string;
  art: ArtKey;
  price: number;
  compareAt?: number;
  level: Level;
  leftHanded?: boolean;
  isKit?: boolean;
  isNew?: boolean;
  /** Tiene demo de sonido (pendiente de grabar en tienda) */
  hasDemo?: boolean;
  variants: Variant[];
  blurb: string;
  description: string;
  specs: [string, string][];
  includes: string[];
  /** Slugs de accesorios compatibles */
  complements: string[];
  warrantyMonths: number;
}

const WOOD = "#c98b3c";
const SUNBURST = "#a8491f";
const BLACK = "#26211c";
const CREAMY = "#ead9b5";
const RED = "#b1332b";
const BLUE = "#2f5d8c";
const BRASS = "#d1a13b";

export const products: Product[] = [
  {
    slug: "guitarra-electroacustica-andina-a40",
    name: "Guitarra electroacústica Andina A40",
    ref: "AND-A40CE",
    brand: "Andina",
    family: "guitarras",
    type: "Electroacústica",
    art: "acustica",
    price: 890_000,
    compareAt: 990_000,
    level: "intermedio",
    hasDemo: true,
    variants: [
      { id: "natural", name: "Natural", hex: WOOD, stock: 4 },
      { id: "sunburst", name: "Sunburst", hex: SUNBURST, stock: 2 },
      { id: "negro", name: "Negro", hex: BLACK, stock: 0 },
    ],
    blurb: "Tapa sólida de abeto, cutaway y previo con afinador.",
    description:
      "Una electroacústica que suena llena sin amplificar y no se queda corta cuando la conectas. El cutaway deja llegar cómodo a los trastes altos y el previo trae afinador, así que afinas en el escenario sin pedal.",
    specs: [
      ["Tapa", "Abeto sólido"],
      ["Aros y fondo", "Caoba"],
      ["Diapasón", "Palo de rosa, 20 trastes"],
      ["Escala", "648 mm"],
      ["Cuerdas", "Metálicas, calibre 12"],
      ["Previo", "3 bandas con afinador"],
      ["Mano", "Diestra"],
    ],
    includes: ["Guitarra", "Llave de ajuste del alma", "Batería de 9 V"],
    complements: ["funda-acolchada-guitarra", "cuerdas-bronce-calibre-12", "afinador-de-pinza-clave"],
    warrantyMonths: 12,
  },
  {
    slug: "guitarra-clasica-bambuco-c10",
    name: "Guitarra clásica Bambuco C10",
    ref: "BAM-C10",
    brand: "Bambuco",
    family: "guitarras",
    type: "Clásica (nylon)",
    art: "acustica",
    price: 420_000,
    level: "principiante",
    variants: [{ id: "natural", name: "Natural", hex: CREAMY, stock: 9 }],
    blurb: "Cuerdas de nylon y mástil cómodo para las primeras clases.",
    description:
      "La guitarra con la que empieza casi todo el mundo. Cuerdas de nylon que no castigan los dedos, acción baja y un sonido cálido que sirve igual para estudiar que para acompañar una reunión.",
    specs: [
      ["Tapa", "Abeto laminado"],
      ["Aros y fondo", "Nato"],
      ["Diapasón", "Nogal, 19 trastes"],
      ["Escala", "650 mm"],
      ["Cuerdas", "Nylon, tensión media"],
      ["Mano", "Diestra"],
    ],
    includes: ["Guitarra"],
    complements: ["funda-acolchada-guitarra", "afinador-de-pinza-clave"],
    warrantyMonths: 12,
  },
  {
    slug: "guitarra-electrica-tairona-st1",
    name: "Guitarra eléctrica Tairona ST-1",
    ref: "TAI-ST1",
    brand: "Tairona",
    family: "guitarras",
    type: "Eléctrica",
    art: "electrica",
    price: 1_250_000,
    compareAt: 1_450_000,
    level: "intermedio",
    isNew: true,
    hasDemo: true,
    variants: [
      { id: "rojo", name: "Rojo vino", hex: RED, stock: 3 },
      { id: "azul", name: "Azul lago", hex: BLUE, stock: 1 },
      { id: "crema", name: "Crema", hex: CREAMY, stock: 5 },
    ],
    blurb: "Tres pastillas simples, puente con trémolo y mástil de arce.",
    description:
      "El formato clásico de tres pastillas: brillante en la posición del puente, redonda en el mástil y con esas posiciones intermedias que funcionan para funk, pop o rock. Llega calibrada desde nuestro taller.",
    specs: [
      ["Cuerpo", "Álamo"],
      ["Mástil", "Arce, perfil en C"],
      ["Diapasón", "Laurel, 22 trastes"],
      ["Pastillas", "3 simples (S-S-S)"],
      ["Puente", "Trémolo de 6 tornillos"],
      ["Controles", "Volumen, 2 tonos, selector de 5 posiciones"],
      ["Mano", "Diestra"],
    ],
    includes: ["Guitarra", "Palanca de trémolo", "Llaves de ajuste"],
    complements: ["amplificador-onda-20", "cable-instrumento-3m", "funda-acolchada-guitarra"],
    warrantyMonths: 12,
  },
  {
    slug: "guitarra-electrica-tairona-st1-zurda",
    name: "Guitarra eléctrica Tairona ST-1 para zurdos",
    ref: "TAI-ST1-LH",
    brand: "Tairona",
    family: "guitarras",
    type: "Eléctrica",
    art: "electrica",
    price: 1_320_000,
    level: "intermedio",
    leftHanded: true,
    variants: [{ id: "negro", name: "Negro", hex: BLACK, stock: 2 }],
    blurb: "La ST-1 construida para mano izquierda, no adaptada.",
    description:
      "Mismo instrumento, cuerpo y cejuela hechos para zurdos. Controles, palanca y salida quedan donde deben quedar.",
    specs: [
      ["Cuerpo", "Álamo"],
      ["Mástil", "Arce, perfil en C"],
      ["Pastillas", "3 simples (S-S-S)"],
      ["Puente", "Trémolo de 6 tornillos"],
      ["Mano", "Zurda"],
    ],
    includes: ["Guitarra", "Palanca de trémolo", "Llaves de ajuste"],
    complements: ["amplificador-onda-20", "cable-instrumento-3m"],
    warrantyMonths: 12,
  },
  {
    slug: "bajo-electrico-tairona-jb4",
    name: "Bajo eléctrico Tairona JB-4",
    ref: "TAI-JB4",
    brand: "Tairona",
    family: "guitarras",
    type: "Bajo",
    art: "bajo",
    price: 1_480_000,
    level: "intermedio",
    variants: [
      { id: "sunburst", name: "Sunburst", hex: SUNBURST, stock: 2 },
      { id: "negro", name: "Negro", hex: BLACK, stock: 3 },
    ],
    blurb: "Cuatro cuerdas, dos pastillas simples y mástil delgado.",
    description:
      "Un bajo de mástil estrecho que se deja tocar rápido. Con las dos pastillas abiertas gruñe; con solo la del mástil redondea para salsa, vallenato o reggae.",
    specs: [
      ["Cuerpo", "Álamo"],
      ["Mástil", "Arce"],
      ["Escala", "864 mm (34\")"],
      ["Cuerdas", "4"],
      ["Pastillas", "2 simples"],
      ["Mano", "Diestra"],
    ],
    includes: ["Bajo", "Llaves de ajuste"],
    complements: ["cable-instrumento-3m", "amplificador-onda-20"],
    warrantyMonths: 12,
  },
  {
    slug: "ukulele-soprano-sabana",
    name: "Ukulele soprano Sabana",
    ref: "SAB-UK21",
    brand: "Sabana",
    family: "guitarras",
    type: "Ukulele",
    art: "ukulele",
    price: 185_000,
    level: "principiante",
    variants: [
      { id: "natural", name: "Natural", hex: WOOD, stock: 12 },
      { id: "azul", name: "Azul", hex: BLUE, stock: 6 },
      { id: "rojo", name: "Rojo", hex: RED, stock: 4 },
    ],
    blurb: "Cuatro cuerdas, tamaño de mochila y sonido alegre.",
    description:
      "El instrumento más fácil para empezar a cantar y acompañarse. Cabe en cualquier maleta y en una tarde ya sacas tres acordes.",
    specs: [
      ["Tamaño", "Soprano, 21\""],
      ["Cuerpo", "Sapele"],
      ["Cuerdas", "4, nylon"],
      ["Clavijas", "Cerradas, cromadas"],
    ],
    includes: ["Ukulele", "Funda"],
    complements: ["afinador-de-pinza-clave"],
    warrantyMonths: 6,
  },
  {
    slug: "kit-mi-primera-guitarra",
    name: "Kit Mi primera guitarra",
    ref: "KIT-GTR-01",
    brand: "Bambuco",
    family: "guitarras",
    type: "Kit para empezar",
    art: "acustica",
    price: 520_000,
    compareAt: 587_000,
    level: "principiante",
    isKit: true,
    variants: [{ id: "natural", name: "Natural", hex: CREAMY, stock: 7 }],
    blurb: "Guitarra clásica, funda, afinador y cuerdas de repuesto.",
    description:
      "Todo lo que se necesita para la primera clase, ya armado y con la guitarra calibrada en el taller. Sale más barato que comprar cada cosa por separado.",
    specs: [
      ["Guitarra", "Bambuco C10, cuerdas de nylon"],
      ["Funda", "Acolchada de 10 mm"],
      ["Afinador", "De pinza, cromático"],
      ["Repuesto", "Juego de cuerdas de nylon"],
    ],
    includes: ["Guitarra clásica Bambuco C10", "Funda acolchada", "Afinador de pinza", "Juego de cuerdas", "Calibración en taller"],
    complements: [],
    warrantyMonths: 12,
  },
  {
    slug: "piano-digital-cumbre-p88",
    name: "Piano digital Cumbre P88",
    ref: "CUM-P88",
    brand: "Cumbre",
    family: "teclados",
    type: "Piano digital",
    art: "teclado",
    price: 2_890_000,
    compareAt: 3_200_000,
    level: "intermedio",
    hasDemo: true,
    variants: [
      { id: "negro", name: "Negro", hex: BLACK, stock: 3 },
      { id: "blanco", name: "Blanco", hex: CREAMY, stock: 1 },
    ],
    blurb: "88 teclas contrapesadas con acción de martillo.",
    description:
      "Tacto de piano en un mueble que cabe en un apartamento. Las teclas pesan más en los graves que en los agudos, como en un acústico, y puedes estudiar con audífonos a cualquier hora.",
    specs: [
      ["Teclas", "88 contrapesadas, acción de martillo"],
      ["Polifonía", "192 notas"],
      ["Sonidos", "24"],
      ["Altavoces", "2 × 12 W"],
      ["Conexiones", "USB, Bluetooth MIDI, 2 salidas de audífonos"],
      ["Peso", "11,8 kg"],
    ],
    includes: ["Piano", "Adaptador", "Pedal de sostenido", "Atril"],
    complements: ["audifonos-de-estudio-onda-h1"],
    warrantyMonths: 12,
  },
  {
    slug: "teclado-portatil-cumbre-k61",
    name: "Teclado portátil Cumbre K61",
    ref: "CUM-K61",
    brand: "Cumbre",
    family: "teclados",
    type: "Teclado portátil",
    art: "teclado",
    price: 780_000,
    level: "principiante",
    variants: [{ id: "negro", name: "Negro", hex: BLACK, stock: 8 }],
    blurb: "61 teclas sensitivas, ritmos y modo de aprendizaje.",
    description:
      "Para las primeras clases y para acompañar. Las teclas responden a la fuerza con que tocas y trae ritmos de cumbia, vallenato y salsa para practicar con pista.",
    specs: [
      ["Teclas", "61 sensitivas"],
      ["Sonidos", "400"],
      ["Ritmos", "200, incluye ritmos latinos"],
      ["Altavoces", "2 × 5 W"],
      ["Alimentación", "Adaptador o 6 pilas AA"],
    ],
    includes: ["Teclado", "Adaptador", "Atril"],
    complements: ["audifonos-de-estudio-onda-h1"],
    warrantyMonths: 12,
  },
  {
    slug: "kit-teclado-para-empezar",
    name: "Kit Teclado para empezar",
    ref: "KIT-KEY-01",
    brand: "Cumbre",
    family: "teclados",
    type: "Kit para empezar",
    art: "teclado",
    price: 990_000,
    compareAt: 1_105_000,
    level: "principiante",
    isKit: true,
    isNew: true,
    variants: [{ id: "negro", name: "Negro", hex: BLACK, stock: 5 }],
    blurb: "Teclado de 61 teclas, base en X, audífonos y funda.",
    description:
      "El teclado K61 con lo que casi siempre toca comprar después: la base, unos audífonos para no pelear en casa y la funda para llevarlo a clase.",
    specs: [
      ["Teclado", "Cumbre K61, 61 teclas sensitivas"],
      ["Base", "En X, altura ajustable"],
      ["Audífonos", "Cerrados, cable de 2 m"],
      ["Funda", "Acolchada con bolsillo"],
    ],
    includes: ["Teclado Cumbre K61", "Adaptador", "Base en X", "Audífonos", "Funda"],
    complements: [],
    warrantyMonths: 12,
  },
  {
    slug: "bateria-electronica-clave-e5",
    name: "Batería electrónica Clave E5",
    ref: "CLV-E5M",
    brand: "Clave",
    family: "percusion",
    type: "Batería electrónica",
    art: "bateria",
    price: 2_350_000,
    level: "intermedio",
    hasDemo: true,
    variants: [{ id: "negro", name: "Negro", hex: BLACK, stock: 2 }],
    blurb: "Parches de malla, 5 tambores, 3 platillos y Bluetooth.",
    description:
      "Para practicar en apartamento sin que suban los vecinos. Los parches de malla rebotan parecido a uno acústico y el módulo recibe música por Bluetooth para tocar encima.",
    specs: [
      ["Parches", "Malla de doble capa"],
      ["Configuración", "Redoblante, 3 toms, bombo, hi-hat, crash, ride"],
      ["Sonidos", "420 en 30 kits"],
      ["Conexiones", "USB MIDI, Bluetooth, audífonos, salida estéreo"],
    ],
    includes: ["Batería", "Módulo", "Pedal de bombo", "Baquetas", "Llave de afinación"],
    complements: ["audifonos-de-estudio-onda-h1"],
    warrantyMonths: 12,
  },
  {
    slug: "congas-clave-tradicion",
    name: "Par de congas Clave Tradición",
    ref: "CLV-CG1011",
    brand: "Clave",
    family: "percusion",
    type: "Percusión latina",
    art: "congas",
    price: 1_690_000,
    compareAt: 1_850_000,
    level: "intermedio",
    variants: [
      { id: "natural", name: "Madera natural", hex: WOOD, stock: 2 },
      { id: "rojo", name: "Rojo", hex: RED, stock: 1 },
    ],
    blurb: "Quinto y conga de 10\" y 11\" con base doble.",
    description:
      "Madera de roble, parches de cuero natural y herrajes que aguantan el viaje. Suenan secas y con cuerpo, como piden la salsa y el son.",
    specs: [
      ["Medidas", "10\" y 11\""],
      ["Casco", "Roble, 2 capas"],
      ["Parches", "Cuero natural"],
      ["Herrajes", "Cromados, 5 tensores"],
    ],
    includes: ["2 congas", "Base doble", "Llave de afinación"],
    complements: [],
    warrantyMonths: 6,
  },
  {
    slug: "acordeon-macondo-tres-hileras",
    name: "Acordeón vallenato Macondo de tres hileras",
    ref: "MAC-31-ADG",
    brand: "Macondo",
    family: "acordeones",
    type: "Acordeón diatónico",
    art: "acordeon",
    price: 3_950_000,
    level: "profesional",
    isNew: true,
    hasDemo: true,
    variants: [
      { id: "rojo", name: "Rojo perlado", hex: RED, stock: 2 },
      { id: "negro", name: "Negro", hex: BLACK, stock: 1 },
    ],
    blurb: "31 botones, 12 bajos, afinación ADG.",
    description:
      "Tres hileras, lengüetas de acero y un fuelle que responde rápido. Sale afinado y revisado de nuestro taller, listo para parranda o para tarima.",
    specs: [
      ["Botones", "31"],
      ["Bajos", "12"],
      ["Afinación", "ADG (5 letras)"],
      ["Lengüetas", "Acero, 2 voces"],
      ["Peso", "4,6 kg"],
    ],
    includes: ["Acordeón", "Correas", "Estuche rígido"],
    complements: [],
    warrantyMonths: 12,
  },
  {
    slug: "saxofon-alto-sabana-as200",
    name: "Saxofón alto Sabana AS-200",
    ref: "SAB-AS200",
    brand: "Sabana",
    family: "vientos",
    type: "Saxofón",
    art: "saxofon",
    price: 2_480_000,
    level: "principiante",
    variants: [{ id: "laca", name: "Laca dorada", hex: BRASS, stock: 3 }],
    blurb: "En Mi bemol, con llave de Fa sostenido agudo.",
    description:
      "Un alto de estudio que afina bien y sella sin esfuerzo. Lo entregamos revisado: zapatillas asentadas y corchos ajustados.",
    specs: [
      ["Afinación", "Mi bemol"],
      ["Acabado", "Laca dorada"],
      ["Llaves", "Hasta Fa sostenido agudo"],
      ["Zapatillas", "Cuero con resonador"],
    ],
    includes: ["Saxofón", "Boquilla y abrazadera", "Caña", "Correa", "Estuche"],
    complements: [],
    warrantyMonths: 12,
  },
  {
    slug: "trompeta-sabana-tr300",
    name: "Trompeta Sabana TR-300",
    ref: "SAB-TR300",
    brand: "Sabana",
    family: "vientos",
    type: "Trompeta",
    art: "trompeta",
    price: 1_150_000,
    compareAt: 1_290_000,
    level: "principiante",
    variants: [
      { id: "laca", name: "Laca dorada", hex: BRASS, stock: 4 },
      { id: "plata", name: "Plateada", hex: "#b9bcc2", stock: 0 },
    ],
    blurb: "En Si bemol, pistones de monel.",
    description:
      "Una trompeta de estudio resistente, con pistones que corren suave y una campana que proyecta. Buena compañera para banda de colegio o papayera.",
    specs: [
      ["Afinación", "Si bemol"],
      ["Pistones", "Monel"],
      ["Campana", "123 mm, latón amarillo"],
      ["Tudel", "Latón dorado"],
    ],
    includes: ["Trompeta", "Boquilla 7C", "Aceite", "Estuche"],
    complements: [],
    warrantyMonths: 12,
  },
  {
    slug: "violin-bambuco-estudio",
    name: "Violín Bambuco Estudio",
    ref: "BAM-V44",
    brand: "Bambuco",
    family: "cuerdas-frotadas",
    type: "Violín",
    art: "violin",
    price: 640_000,
    level: "principiante",
    variants: [
      { id: "4-4", name: "4/4 (adulto)", hex: SUNBURST, stock: 5 },
      { id: "3-4", name: "3/4", hex: SUNBURST, stock: 3 },
      { id: "1-2", name: "1/2", hex: SUNBURST, stock: 2 },
      { id: "1-4", name: "1/4", hex: SUNBURST, stock: 0 },
    ],
    blurb: "Tapa de abeto, fondo de arce y cuatro microafinadores.",
    description:
      "Violín de estudio montado en nuestro taller: puente tallado, alma ubicada y cuerdas a la altura correcta. Elige el tamaño según el brazo; si dudas, tráelo a la sede y lo medimos.",
    specs: [
      ["Tapa", "Abeto"],
      ["Fondo y aros", "Arce"],
      ["Diapasón", "Ébano"],
      ["Cordal", "Con 4 microafinadores"],
    ],
    includes: ["Violín", "Arco", "Colofonia", "Estuche"],
    complements: [],
    warrantyMonths: 12,
  },
  {
    slug: "microfono-dinamico-onda-m58",
    name: "Micrófono dinámico Onda M58",
    ref: "OND-M58",
    brand: "Onda",
    family: "audio",
    type: "Micrófono",
    art: "microfono",
    price: 320_000,
    level: "intermedio",
    variants: [{ id: "negro", name: "Negro", hex: BLACK, stock: 10 }],
    blurb: "Cardioide para voz en vivo, cuerpo metálico.",
    description:
      "El micrófono de batalla para cantar en vivo: recoge lo que tiene al frente, rechaza el ruido del escenario y aguanta caídas.",
    specs: [
      ["Tipo", "Dinámico"],
      ["Patrón", "Cardioide"],
      ["Respuesta", "50 Hz – 15 kHz"],
      ["Conector", "XLR"],
    ],
    includes: ["Micrófono", "Pinza", "Estuche"],
    complements: ["cable-instrumento-3m"],
    warrantyMonths: 12,
  },
  {
    slug: "amplificador-onda-20",
    name: "Amplificador de guitarra Onda 20",
    ref: "OND-G20",
    brand: "Onda",
    family: "audio",
    type: "Amplificador",
    art: "amplificador",
    price: 560_000,
    compareAt: 620_000,
    level: "principiante",
    variants: [{ id: "negro", name: "Negro", hex: BLACK, stock: 6 }],
    blurb: "20 W, dos canales y salida de audífonos.",
    description:
      "Tamaño de cuarto, con canal limpio y canal saturado. La salida de audífonos apaga el parlante para estudiar de noche.",
    specs: [
      ["Potencia", "20 W"],
      ["Parlante", "8\""],
      ["Canales", "Limpio y saturado"],
      ["Ecualización", "3 bandas"],
      ["Conexiones", "Entrada auxiliar, audífonos"],
    ],
    includes: ["Amplificador", "Cable de corriente"],
    complements: ["cable-instrumento-3m"],
    warrantyMonths: 12,
  },
  {
    slug: "audifonos-de-estudio-onda-h1",
    name: "Audífonos de estudio Onda H1",
    ref: "OND-H1",
    brand: "Onda",
    family: "audio",
    type: "Audífonos",
    art: "audifonos",
    price: 210_000,
    level: "principiante",
    variants: [{ id: "negro", name: "Negro", hex: BLACK, stock: 14 }],
    blurb: "Cerrados, cómodos para horas de práctica.",
    description:
      "Aíslan lo suficiente para practicar piano o batería electrónica sin subir el volumen. Incluyen adaptador de 6,3 mm.",
    specs: [
      ["Tipo", "Cerrados, circumaurales"],
      ["Impedancia", "32 Ω"],
      ["Cable", "2 m, desmontable"],
    ],
    includes: ["Audífonos", "Adaptador de 6,3 mm"],
    complements: [],
    warrantyMonths: 6,
  },
  {
    slug: "funda-acolchada-guitarra",
    name: "Funda acolchada para guitarra",
    ref: "NMM-FG10",
    brand: "Sabana",
    family: "accesorios",
    type: "Estuches y fundas",
    art: "estuche",
    price: 95_000,
    level: "principiante",
    variants: [{ id: "negro", name: "Negro", hex: BLACK, stock: 20 }],
    blurb: "Acolchado de 10 mm, correas de morral y bolsillo.",
    description: "Sirve para guitarra clásica y acústica. Tela repelente al agua y bolsillo para partituras y cables.",
    specs: [
      ["Acolchado", "10 mm"],
      ["Sirve para", "Clásica y acústica"],
      ["Correas", "Tipo morral"],
    ],
    includes: ["Funda"],
    complements: [],
    warrantyMonths: 1,
  },
  {
    slug: "cuerdas-bronce-calibre-12",
    name: "Cuerdas de bronce para guitarra acústica",
    ref: "CLV-BR12",
    brand: "Clave",
    family: "accesorios",
    type: "Cuerdas",
    art: "cuerdas",
    price: 38_000,
    level: "principiante",
    variants: [{ id: "12", name: "Calibre 12", hex: BRASS, stock: 40 }],
    blurb: "Bronce fosforado, calibre 12–53.",
    description: "Juego completo de seis cuerdas. Brillo equilibrado y buena duración.",
    specs: [
      ["Material", "Bronce fosforado"],
      ["Calibre", "12–53"],
    ],
    includes: ["6 cuerdas"],
    complements: [],
    warrantyMonths: 0,
  },
  {
    slug: "afinador-de-pinza-clave",
    name: "Afinador de pinza Clave",
    ref: "CLV-T1",
    brand: "Clave",
    family: "accesorios",
    type: "Afinadores",
    art: "cuerdas",
    price: 32_000,
    level: "principiante",
    variants: [{ id: "negro", name: "Negro", hex: BLACK, stock: 35 }],
    blurb: "Cromático, pantalla a color, pila incluida.",
    description: "Se engancha en la pala y afina por vibración, aunque haya ruido alrededor.",
    specs: [
      ["Modos", "Cromático, guitarra, bajo, ukulele, violín"],
      ["Pila", "CR2032 incluida"],
    ],
    includes: ["Afinador", "Pila"],
    complements: [],
    warrantyMonths: 1,
  },
  {
    slug: "cable-instrumento-3m",
    name: "Cable de instrumento de 3 metros",
    ref: "OND-C3",
    brand: "Onda",
    family: "accesorios",
    type: "Cables",
    art: "cuerdas",
    price: 45_000,
    level: "principiante",
    variants: [{ id: "negro", name: "Negro", hex: BLACK, stock: 30 }],
    blurb: "Conectores de 6,3 mm, malla de cobre.",
    description: "Cable silencioso con conectores metálicos. Recto en ambos extremos.",
    specs: [
      ["Largo", "3 m"],
      ["Conectores", "6,3 mm rectos"],
    ],
    includes: ["Cable"],
    complements: [],
    warrantyMonths: 1,
  },
];

export const brands = Array.from(new Set(products.map((p) => p.brand))).sort();

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getFamily(id: string) {
  return families.find((f) => f.id === id);
}

export function totalStock(p: Product) {
  return p.variants.reduce((n, v) => n + v.stock, 0);
}

export function firstAvailable(p: Product) {
  return p.variants.find((v) => v.stock > 0) ?? p.variants[0];
}
