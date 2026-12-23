# Milo y Milo Portátil

Página bilingüe de Milo, hecha con Vite, JavaScript sin framework y Three.js. Usa rutas relativas (`base: './'`), así que funciona igual en una subcarpeta que en la raíz de un dominio. **Milo es un prototipo y la web no cobra nada.** Cada subida a `main` la publica en `milo.hyperfocus.es` con GitHub Actions (ver [despliegue](docs/despliegue.md)).

## Desarrollo en Windows

Con Node 22.23 y las dependencias del lockfile, en PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

La comprobación visual usa la web **compilada**: compila siempre antes de lanzarla. Si falta Chromium, instálalo o indica su ruta en `CHROMIUM_PATH`.

```powershell
node node_modules/playwright-core/cli.js install chromium
npm.cmd run check -- evidencias
npm.cmd run check -- - demo avisos
```

La primera orden guarda capturas de todas las secciones en `evidencias` (fuera de Git), a 320, 390, 768 y 1440 px, en los dos idiomas y con los dos modelos. Con `-` no hace capturas, y detrás se puede pedir solo algún bloque. Los bloques prueban anchos, idiomas, menú, enlaces con y sin variables, carga, demo, avisos, modelos, despiece, app, movimiento reducido, falta de WebGL y de modelos 3D, carrito simulado, contraste y extras. No necesitan acceso a Stripe.

## Las secciones

| Ancla | Qué cuenta |
| --- | --- |
| `#hero` | Qué es Milo, con los dos modelos |
| `#pregunta` | Demo de cinco frases y botón naranja (alias antiguo: `#hola`) |
| `#viaje` | Un viaje de ejemplo en cuatro momentos |
| `#avisos` | Seis avisos y la cara que pone Milo |
| `#modelos` | Comparación de los dos, a escala, y medidas plegadas (alias antiguo: `#ficha`) |
| `#app` | La app para Android |
| `#dentro` | El despiece en cuatro pasos |
| `#necesitas` | Qué hace falta y qué no hace |
| `#historia` | En qué punto estamos y quién hay detrás |
| `#planes` | Precios previstos de la app |
| `#faq` | Preguntas |
| `#avisame` | Lista de aviso y carrito, que está oculto (alias antiguo: `#precio`) |

## Qué cambiar y dónde

- `index.html` tiene las secciones y los textos fijos, con el inglés en `data-en`. `src/content.js` tiene los demás textos en pares `[español, inglés]`: frases, viaje, avisos, comparación, piezas, planes y preguntas.
- `src/main.js` une todo: idioma, modelo elegido, menú, demo, avisos, viaje y despiece. Hay **un solo selector de modelo**: los botones «Elegir» de `#modelos`. El modelo elegido se usa en toda la página.
- `src/style.css` tiene los colores de la guía de marca. El naranja `#FF5A36` se reserva para Milo, el botón principal y la línea de la carretera. No lo uses en textos, bordes ni pestañas.
- `src/cabin.js` dibuja el interior del coche en SVG, con luz de día o de noche según `data-light` o el momento del viaje, y la línea de carretera que une las secciones.
- `src/tours.js` tiene los seis temas de la app con sus textos y `src/showcase.js` los pinta. En `public/app/` hay 19 capturas de la app Android con datos ficticios, en español. Se hacen por ADB con la cuenta Demo o con un servidor local de pruebas, y se recortan sin barra de estado a 864 × 1776.
- **A Milo se le habla en el coche, no desde el móvil.** «Hablar con Milo en el móvil» y «Voz de más calidad» solo existen en la cuenta Demo: no deben salir en la web. Tampoco el chat de Inicio, el correo de Ajustes, el apodo ni el mapa centrado en tu ubicación.
- `node scripts/demo.mjs` monta el vídeo sin sonido y sus subtítulos en inglés con las grabaciones de `scripts/clips` y las capturas. Necesita ffmpeg y Chromium. Si cambia la duración, actualízala en `index.html` y `scripts/check.mjs`.
- La portada tiene un botón redondo para la luz (día, noche, lluvia), que es `data-light` en `#hero`. El salpicadero es siempre negro. «¿Me sirve?» está en `#necesitas` y sus respuestas, en `src/content.js`: explican qué falta, sin prometer compatibilidad.
- En `#historia`, `aria-current="step"` marca el momento actual. Lo que viene después son objetivos, sin fecha.
- `#everywhere` cuenta Milo Everywhere, un objetivo ampliado de Kickstarter, y dos ideas más: Milo fuera del coche y la dashcam. Todo va en condicional, porque no está hecho ni prometido. No pongas cada cuánto se actualiza la ubicación, ni costes, ni logotipos o certificaciones de Apple y Google. `public/cam.webp` sale de las piezas de `camara/modelos-3d` de Hyper_Pilot.
- El idioma se guarda en `localStorage`. El nombre que se escribe para el saludo no sale del navegador ni se guarda.
- Los tests vigilan que no falte ninguna traducción, que «Aún por decidir» salga una sola vez y que no haya archivos publicados sin usar.

## Variables

Se ponen en GitHub → Settings → Secrets and variables → Actions → Variables. En local, en `.env.local` (ver `.env.example`). Todas son públicas: nunca pongas claves.

| Variable | Qué hace | Si está vacía |
| --- | --- | --- |
| `VITE_WAITLIST_URL` | Página externa (HTTPS) donde apuntarse. Es el destino del botón principal | «Aún no hemos abierto la lista» y el botón lleva a la demo |
| `VITE_RESERVATIONS_OPEN` | Con `true` enseña el carrito. **No activa el cobro** | Carrito oculto |
| `VITE_CONTACT_URL`, `VITE_LEGAL_URL`, `VITE_PRIVACY_URL`, `VITE_COOKIES_URL`, `VITE_TERMS_URL` | Enlaces del pie (HTTPS) | El enlace no aparece |

## Google y redes

`index.html` lleva la descripción, la dirección canónica, los datos para compartir y los datos estructurados de Hyperfocus como organización. No hay ficha de producto porque no hay precio final ni valoraciones. Los robots que no ejecutan JavaScript reciben el español.

La dirección pública está escrita en `index.html`, `public/robots.txt` y `public/sitemap.xml`. Hay que cambiarla en los tres sitios si cambia el dominio (un test comprueba que coincidan). Mientras GitHub Pages siga activo, su copia apunta a esa misma dirección como canónica.

## Modelos 3D

Arrastra en horizontal para girar y en vertical con el ratón para inclinar. En la tarjeta del Portátil, arrastrar hacia arriba lo quita de la base. Con el teclado, usa las cuatro flechas e Inicio para centrar. Si lo giras vuelta y media seguida, se marea un momento y vuelve a mirar al frente. El movimiento reducido quita la inercia y las animaciones.

```powershell
npm.cmd run models -- "C:\Proyectos\Hyper_Pilot\hardware\modelos-3d"
# Con el servidor de desarrollo abierto en localhost:5173
npm.cmd run posters
npm.cmd run og
```

El Portátil es el R2.2 y sale de la rama `claude/ecstatic-fermi-w2f1qg` de Hyper_Pilot (commit `afb01b7`). Mientras no esté en `main`, exporta desde esa rama. Al regenerar, `milo.glb` y las vistas `milo-*` solo deben cambiar si cambia Milo. `npm run og` crea `public/og.jpg` con los modelos del momento.

El exportador lee exclusivamente los STL de `v3.1/montado` y `portatil/r2/montado`. Genera `public/milo.glb` (15 piezas) y `public/portatil.glb` (9). Conserva los nombres de archivo sin extensión y las coordenadas del CAD en mm, Z arriba y frente hacia −Y. Recalcula normales con aristas, suelda y comprime con meshopt. Vuelve a abrir los resultados y comprueba la caja de cada nodo con su transformación, tolerancia 0,02 mm. Los GLB están destinados a este visor que interpreta sus coordenadas en mm.

`src/hardware.js` añade geometrías ilustrativas de la pantalla, placa, conectores, antena y anillo según las cotas del CAD. En el Portátil añade también el pulsador que va bajo el botón, entre los dos brazos del chasis, y la hembra USB-C de la base. Las medidas salen de `portatil_r2.py` y `portatil_cad.py`. No son planos de fabricación. `src/scene.js` orienta el conjunto, aplica los desplazamientos sobre grupos independientes de las transformaciones de compresión y dibuja cada pantalla con su propia textura. En el Portátil, la retirada cotidiana desplaza el cuerpo entero y deja el soporte en el salpicadero. Solo en el despiece se abre la tapa inferior en torno a (0, −18,3, 1,2) mm con −7° y salida de 2 mm en Y. El alojamiento USB de la base sigue en validación.

`src/dimensions.js` pone las cotas sobre vistas ortográficas: cada imagen ocupa 124 mm, con el suelo a 42 mm por debajo del centro. El ancho de 58 mm es el del cuerpo sin cápsulas. La altura incluye la base y el botón. Al cambiar de CAD hay que revisar las cotas y regenerar las vistas. La comparación a escala usa un móvil genérico de 150 × 72 mm.

`#dentro` tiene cuatro pasos. En pantallas grandes avanzan al bajar, con la sección fija durante una pantalla más. En móvil, con movimiento reducido o en ventanas bajas se cambian con los botones, sin fijar nada (los límites están en `paged`, en `src/main.js`, y en `src/style.css`).

El módulo 3D y los modelos se piden cuando el resto de la página ya ha cargado. Un único renderer pinta solo las vistas visibles que cambian. Sin WebGL o con ahorro de datos quedan las imágenes, los textos y las caras, dibujadas en 2D.

## Carrito y cobro

El carrito está oculto y el botón de pago, cerrado. Los importes de reserva y el total se calculan en `src/reservation.js`. Si cambian, hay que revisar también los precios del servidor y las pruebas. El pedido se guarda en `sessionStorage` de la pestaña.

En desarrollo, pon `VITE_RESERVATION_MOCK=success` o `error` en `.env.local` y reinicia Vite: aparece el carrito con un pago simulado que no llama a ninguna API.

Ver [lista de aviso, Stripe, pruebas y despliegue](docs/produccion.md) para lo que falta antes de abrir los cobros.
