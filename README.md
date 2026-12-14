# Nuevo Mundo Musical

Tienda en línea de instrumentos musicales con taller propio. Versión de muestra: catálogo,
precios, marcas, sede e historia son **de ejemplo** y viven en `lib/` hasta conectar el panel.

```bash
npm run dev      # http://localhost:3003
npm run build
```

Next.js 15 (App Router) · Tailwind CSS v4 (tokens en `app/globals.css`) · Framer Motion · Lucide.

## Páginas

| Ruta | Qué es |
|------|--------|
| `/` | Inicio: portada tipo afiche con el instrumento destacado, seis familias en forma de teclado, vitrina, taller, historia y sede |
| `/catalogo?familia=&tipo=` | Listado con filtros (existencia, precio; nivel y marca se quitaron a pedido del cliente), orden y guía «Cómo elegir» por familia |
| `/producto/[slug]` | Ficha: acabados o tamaños como variantes, existencias, ficha técnica, qué incluye, «Completa tu equipo» |
| `/taller` | Servicios con precio mínimo, proceso y orden de taller que se paga en la página |
| `/taller/orden/[code]` | Seguimiento de la orden: historial, cotizaciones adicionales y precio final |
| `/nosotros` | Historia (línea de tiempo en pentagrama), valores y sede |
| `/contacto`, `/ayuda` | Contacto; envíos, garantía, cambios y pagos |
| `/checkout` | Datos, entrega (envío o recogida) y resumen. El pago con Wompi aún no está conectado |

## Dónde está cada cosa

- `lib/site.ts`: datos de la tienda, sede, regla de envío, WhatsApp. `lib/catalog.ts`: familias y productos.
  `lib/workshop.ts`: servicios y precios del taller. `lib/cms/sections.ts`: textos de las páginas (respaldo de lo
  que se edita en el panel). Las páginas públicas están en `app/(tienda)/`.
- `components/art/InstrumentArt.tsx`: ilustraciones de línea que hacen de foto de producto. El color del
  acabado elegido tiñe el instrumento. Se reemplazan por fotos reales.
- `components/sections/Hero.tsx`: portada tipo afiche. Titular que sube renglón a renglón, disco de latón con
  el instrumento encima (capas que se mueven con el cursor y giran con el scroll), sello giratorio, etiqueta
  colgada con acabados y compra, pentagrama que se comba al pasar el cursor y cinta inclinada con las familias.
- `components/stage/`: `HeroStage` guarda el instrumento destacado y `PlayerDock` es la barra inferior con
  forma de reproductor que aparece al dejar la portada (la ficha de producto la reutiliza como barra de compra).
- `components/ui/VibratingString.tsx`: la cuerda que vibra (subrayados y enlaces del menú).
  `Equalizer.tsx`: barras de ecualizador.
- `components/sections/KeysNav.tsx`: familias como teclas de piano. `ScoreTimeline.tsx`: historia como partitura.
  `Story.tsx`: disco de vinilo con el emblema.
- `lib/sound.tsx`: sonido opcional (Web Audio, sin archivos). Apagado por defecto; se enciende en el menú.
- `components/cart/`: carrito en `localStorage` (`nmm_cart`) y panel lateral con barra de envío gratis.
- Logo: `logo.jpeg` es el original del cliente (una captura). `public/brand/emblema.png` es el emblema
  recortado y se usa como máscara CSS (`.emblem`); el nombre va en tipografía. Falta el logo en vector.

## Taller: se vende en la página

El taller no se cierra por WhatsApp: la orden se arma y se paga en el sitio, para que la venta quede
registrada y genere comisión. WhatsApp queda solo para preguntas.

1. **`/taller` → «Arma tu orden»** (`components/sections/WorkshopOrderBuilder.tsx`): servicio con su
   **precio mínimo** (`lib/workshop.ts`), datos del instrumento y cómo llega (sede, desde Colombia o
   desde otro país). «Añadir al pedido» lo manda al carrito como orden de taller (`nmm_taller` en
   `localStorage`) y se paga en `/checkout` junto con lo demás.
2. **`/taller/orden/[code]`** (ejemplo: `NMM-T-0042`, datos en `lib/workshop-orders.ts`): seguimiento con
   el historial (pago, guía, recepción, diagnóstico), las **cotizaciones adicionales** que el cliente
   acepta y paga o rechaza, y la cuenta hasta el precio final.
3. **Comisión:** la base son solo los cargos `service`. Los cargos `shipping` (ida y regreso) se trasladan
   a la transportadora y **no generan comisión**. Por eso cada línea lleva su `kind`.

### Envíos (Envia.com)

`components/sections/ShippingQuote.tsx` cotiza ida y regreso, **siempre en pesos** (es la moneda de Wompi).
**Solo cotiza** (`POST /ship/rate/`), que no descuenta saldo: el sitio no genera guías ni recolecciones.

- `lib/envia.ts` (solo servidor) y `app/api/envios/cotizar/route.ts` (máx. 8 consultas por minuto por IP).
  El token va en `.env.local` (`ENVIA_API_TOKEN`, ver `.env.example`) y nunca llega al navegador.
- Nacional: ciudad de una lista con buscador (`lib/co-cities.ts`). Envia identifica cada ciudad por su código
  DANE (Bogotá = `11001000`) en `city` y `postalCode`. Internacional: país + código postal; ciudad y estado
  salen de `geocodes.envia.com`. El origen del taller está en `site.workshopOrigin` (de ejemplo).
- Cajas estimadas por instrumento en `PACKAGES`; países ofrecidos en `lib/ship-countries.ts`.
- En sandbox las tarifas no son reales (Servientrega e Interrapidísimo devuelven $290–$430; FedEx hacia
  Colombia, valores absurdos) y la página lo avisa. Coordinadora no cotiza por la API; cada transportadora
  tiene 6 s para responder.
- No resuelve la aduana: la importación temporal para reparación se define con el cliente y la transportadora.

### Lo que el backend necesita para esto

- Orden de taller con **cargos** (`service` / `shipping`, estado pagado / por decidir / rechazado) y **eventos**.
- Cotización adicional creada desde el panel, con pago por Wompi desde la página de la orden.
- Comisión calculada sobre los cargos `service` pagados, sin los `shipping`.
- Generar la guía de Envia desde el panel al confirmarse el pago (eso sí descuenta saldo).

## Conexión con el backend (Storefront API)

Con `STOREFRONT_API_URL` y `TENANT_API_KEY` (solo de servidor) la tienda deja de usar los datos de ejemplo. Sin ellas sigue funcionando como maqueta.

| Módulo | Cómo quedó conectado |
|---|---|
| Catálogo | `lib/storefront/catalog.ts` lee `/categories`, `/catalog`, `/store-info` y `/services` una vez en el servidor (`app/layout.tsx`, ISR 60 s) y lo reparte con `components/CatalogProvider.tsx` (`useCatalog()`). Categoría = familia, subcategoría = tipo, variantes = tamaños. Lo editorial (descripción, ficha técnica, qué incluye, ilustración) no tiene campo en el backend: se toma de `lib/catalog.ts` cuando el producto se llama igual; un producto nuevo del panel sale sin esos bloques |
| Fotos | `ProductPhoto.tsx` pone la foto del panel encima de la ilustración; si no hay foto queda el dibujo |
| Pago | `app/api/checkout/route.ts` arma el intento (`/payments/intent`) en el servidor: el navegador solo manda qué lleva. Redirige al checkout web de Wompi y `/checkout/resultado` consulta el estado |
| Micrófonos y envío | El backend no cobra servicios por carrito: son **productos** en las categorías «Pre-amplificación» y «Envíos» (producto «Envío a domicilio»), que la tienda no muestra como familias. Precio y existencias se cambian en el panel |
| Contacto | `ContactForm.tsx` → `/api/storefront/contact` → bandeja «Mensajes» |
| Diagnóstico por Meet | `MeetBooking.tsx`: horarios reales (`/availability`) del servicio virtual con reserva en línea, reserva (`/bookings`) y `/taller/cita/[token]` para consultar o cancelar |
| Caché | `POST /api/revalidate` (cabecera `X-Revalidate-Secret` = `REVALIDATE_SECRET` = `SITE_REVALIDATE_SECRET` del backend); el backend la llama si `companies.storefront_url` apunta a la tienda |
| Textos de las páginas | `lib/cms/load.ts` lee la página `inicio` del CMS (`/cms/pages/inicio`) y `/cms/config` en el servidor, con la misma caché del catálogo. Ver «Textos editables desde el panel» |

`app/api/storefront/[...path]/route.ts` es el proxy del navegador (lista cerrada de rutas). `scripts/seed-backend.mts` carga el catálogo de ejemplo, los cargos del checkout, el servicio de Meet, el horario y el profesional «Taller» en la empresa del admin que se le pase:

```bash
API_URL=http://localhost:3001/api/v1 ADMIN_EMAIL=... ADMIN_PASSWORD=... \
  node --experimental-strip-types scripts/seed-backend.mts
```

### Textos editables desde el panel (CMS)

La empresa cambia los textos de la tienda en **Contenido web** del panel, con el editor visual (el sitio a un lado y el formulario al otro), y los publica cuando quiera. Funciona igual que en la landing del spa.

- **Modelo.** Un sitio del CMS con una sola página, `inicio` («Textos de la tienda»), y 26 secciones: una por bloque de la tienda. Van todas en la misma página porque el editor visual del panel solo muestra la página `inicio`. El nombre de cada sección (`label`) dice dónde aparece («Taller · Servicios», «Pie de página»…) y es lo que la une con la tienda: no se cambia.
- **Respaldo.** `lib/cms/sections.ts` tiene los mismos textos con la misma forma. Sin backend, sin sitio en el CMS, con el CMS caído durante el build o si falta una sección, la tienda usa esos. Lo que llega del panel se pone encima campo por campo (`overlay`), así un contenido incompleto no rompe la página.
- **Lectura.** `loadSiteTexts()` (`lib/cms/load.ts`) en el servidor; los componentes de cliente lo reciben con `useSiteContent()` (`components/SiteContentProvider.tsx`). Cada página es una vista (`components/views/*View.tsx`) que usan la ruta pública y la vista previa.
- **Contacto.** WhatsApp, teléfono, correo y dirección salen de «Datos de contacto» del sitio (`lib/cms/contact.ts`): el teléfono es también el WhatsApp, y la dirección admite un segundo renglón para la ciudad. El enlace del mapa y las redes son `social_links` (`maps`, `instagram`, `facebook`, `youtube`), que maneja soporte. El horario es texto de la sección «Sede y horario».
- **Vista previa.** `app/cms-preview` (dinámica, exige `?token=` del panel, no se indexa y solo se deja enmarcar por `CMS_PANEL_ORIGINS`) pinta el borrador. `?pagina=taller|nosotros|ayuda|contacto|guitarra` elige la página; `components/cms/CmsEditBridge.tsx` habla con el panel por `postMessage`, marca cada sección (`data-cms="<clave>"` en el HTML) y pone abajo una barra para pasar de una página a otra.
- **Al publicar** el backend llama a `/api/revalidate` y el cambio se ve en segundos (necesita `REVALIDATE_SECRET` y que `cms_sites.public_url` o `companies.storefront_url` apunten a la tienda).
- **Qué puede cambiar la empresa** (candado «solo contenido» del backend): textos y fotos. No puede agregar ni quitar elementos de una lista (una pregunta más en Ayuda, un servicio más), ni cambiar enlaces. Eso lo hace soporte entrando como la empresa. En los títulos, `*texto*` sale resaltado y un salto de línea parte el renglón.
- **No sale del CMS:** precios de los servicios del taller (`lib/workshop.ts`, de ahí se cobra), regla de envío (`site.shipping`), menú principal, títulos de pestaña y descripciones para buscadores, mensajes escritos de WhatsApp, y los textos de catálogo, ficha, carrito y checkout.

Carga inicial (la corre el super admin; no pisa lo que ya exista):

```bash
API_URL=https://<api>/api/v1 ADMIN_EMAIL=<super admin> ADMIN_PASSWORD=... \
  COMPANY_ID=<empresa> SITE_URL=https://<dominio de la tienda> \
  node --experimental-strip-types scripts/seed-cms.mts
```

Para agregar un bloque editable: añadirlo a `DEFAULT_CONTENT` y `SECTION_META` en `lib/cms/sections.ts`, leerlo en el componente, ponerle `data-cms="<clave>"` y volver a correr la carga.

**Sin conectar todavía** (el backend no lo tiene): la orden de taller con envíos cotizados y su seguimiento (`/taller/orden/[code]` sigue de ejemplo), el cobro del diagnóstico por Meet, los precios de los demás servicios del taller, datos de factura como campos propios (hoy viajan en la dirección del cliente), Addi, y descripción/ficha técnica por producto.

**Buscador.** La lupa del menú (también «/» o Ctrl/⌘ + K) abre `components/search/SearchDialog.tsx`: busca al teclear en instrumentos (nombre, referencia, marca, tipo, ficha técnica, descripción), familias y tipos, servicios del taller y páginas. El motor está en `lib/search.ts` y corre en el navegador sobre el catálogo ya cargado: ignora tildes y mayúsculas, acepta plurales, palabras a medias, un error de tecleo y algunos sinónimos. `/catalogo?q=` muestra todos los productos que coinciden.

**Banners del panel.** `loadCatalog()` lee `/storefront/banners`. La «barra de aviso» ocupa la franja negra de arriba (`components/banners/PromoBar.tsx`; si hay varias se turnan) y la «ventana emergente» sale una vez por banner y navegador (`PromoModal.tsx`). Ambas llevan al producto, familia o tipo enlazado y suman vistas y clics en el panel.

**Fotos del producto.** El panel guarda hasta tres fotos por producto y la ficha las muestra como carrusel (`components/product/ProductGallery.tsx`): pasan solas cada 4 s, con puntos, flechas y deslizamiento en el celular. El backend entrega siempre las tres direcciones aunque la foto no exista, así que la ficha prueba cada una y solo muestra las que cargan; sin ninguna queda la ilustración. Al cambiar una foto en el panel cambia el `?v=` de la dirección y la tienda se refresca sola.

## Despliegue (AWS Amplify)

`amplify.yml` usa Node 22 y escribe las variables de servidor en `.env.production` antes del build.

| Variable en Amplify | Para qué | Obligatoria |
|---|---|---|
| `ENVIA_API_TOKEN` | Token de **pruebas** de Envia. Sin ella el sitio se publica igual y la cotización queda apagada | No |
| `ENVIA_API_URL`, `ENVIA_QUERIES_URL` | Por defecto, las de pruebas (`api-test` / `queries-test`) | No |
| `NEXT_PUBLIC_SITE_URL` | Dominio propio; si falta se usa el de Amplify | No |
| `STOREFRONT_API_URL`, `TENANT_API_KEY` | Conexión con el backend. Sin ellas se publica la maqueta | No |
| `REVALIDATE_SECRET` | Igual a `SITE_REVALIDATE_SECRET` del backend: lo que se publica en el panel se ve en segundos | No |
| `CMS_PANEL_ORIGINS` | Quién puede enmarcar `/cms-preview` (editor visual). Por defecto, el panel de producción | No |

Candados de la versión de muestra:

- El sitio **solo cotiza** en Envia; no existe código que genere guías, recolecciones ni cancelaciones.
- Solo habla con el entorno de pruebas: con una URL de producción la cotización se apaga sola
  (`enviaReady()` en `lib/envia.ts`), salvo `ENVIA_ALLOW_LIVE=1`.
- El pago con Wompi no está conectado: ningún botón cobra.
- `app/robots.ts` y `robots` en `app/layout.tsx` impiden que los buscadores indexen los datos de ejemplo.
  Quitarlos al publicar la tienda real.
- `.env.local` y `.env.production` están en `.gitignore`: el token no se sube al repositorio.

## Pendiente para salir a producción

1. Crear la empresa en el panel y conectar el catálogo real por el Storefront API (`X-Tenant-Key` vía proxy BFF, como en `ethra-sport-nextjs`).
2. Conectar el checkout a `POST /storefront/payments/intent` y a Wompi; página de resultado.
3. Fotos reales de producto, datos de la sede, historia y políticas definitivas.
4. Formulario de contacto hacia el panel (hoy abre WhatsApp con el mensaje escrito). Órdenes de taller reales.
5. El backend no tiene todavía marca como dato del producto, atributos filtrables (nivel, zurdo) ni recogida en sede en el pedido.
