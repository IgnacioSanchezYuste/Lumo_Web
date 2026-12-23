# Milo y Milo Portátil

Landing bilingüe en Vite, JavaScript y Three.js. La compilación usa rutas relativas con `base: './'`. La web pública permite preparar el pedido. **El cobro está deshabilitado**, incluso con variables de pruebas. Un push a main puede publicar mediante GitHub Actions.

## Desarrollo en Windows

Con Node 22.23 y las dependencias del lockfile, en PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

Para las pruebas visuales, instala Chromium de Playwright si falta y ejecuta la comprobación después de compilar.

```powershell
node node_modules/playwright-core/cli.js install chromium
npm.cmd run check -- evidencias
```

El directorio opcional de capturas queda fuera de Git y del sitio. El script sirve la compilación en una subruta local, usa Chromium con WebGL por software y prueba ambos idiomas, teclado, toque, cambio de modelo, selección durante la carga, desplazamiento reversible, movimiento reducido, cancelación, URL manipulada, WebGL y GLB fallidos. Arranca además servidores de desarrollo efímeros para probar la simulación. Las pruebas unitarias cubren cantidades, importes, enlaces con parámetros, errores y solicitudes duplicadas. No necesitan acceso a Stripe.

## Qué cambiar y dónde

- `index.html` contiene la portada, las secciones y los textos estáticos con traducción en `data-en`. `src/content.js` contiene los pares ES/EN dinámicos. `src/main.js` mantiene la selección, el idioma, el viaje, la galería y el desplazamiento. `src/style.css` contiene las fuentes locales y las adaptaciones móviles.
- `src/reservation.js` gestiona el pedido. El selector sugiere una unidad hasta la primera edición. Las cantidades editadas y el modelo sugerido se guardan en sessionStorage de la pestaña. El idioma se conserva en localStorage. El saludo solo se dibuja en el navegador.
- `src/showcase.js` contiene las categorías de la demo, los ejemplos interactivos y el visor. En `public/app/` hay cinco capturas de la cuenta Demo (datos ficticios, interfaz española) y un montaje sin sonido que se solicita al pulsar el botón del vídeo. Los ejemplos de conversación, familia y carácter están identificados como simulaciones y no envían nada. El vídeo se puede sustituir conservando el nombre `demo.mp4` y actualizando su duración en `index.html` y los subtítulos en inglés en `public/app/demo-en.vtt`.
- En `#historia`, `aria-current="step"` identifica el hito en curso. Los hitos posteriores son objetivos, sin fecha de entrega. Texto y fotografía del equipo de [Hyperfocus](https://hyperfocus.es/sobre-nosotros).
- La vista previa social usa `public/og.jpg` y el HTML inicial en español. Los metadatos cambian al seleccionar inglés en el navegador. Los robots que no ejecutan JS reciben el español. La imagen social apunta a GitHub Pages. Actualizar su URL absoluta en `index.html` al cambiar de dominio.

## Prototipos

Cada visor permanece en su sección. Arrastra en horizontal para girar y en vertical con el ratón para inclinar. Con el teclado, usa las cuatro flechas y la tecla Inicio para centrar. El movimiento reducido elimina la inercia y la animación automática de las caras. En el despiece, Anterior y Siguiente cambian de paso.

La sección `#ficha` usa vistas ortográficas del conjunto montado. `src/dimensions.js` coloca las cotas nominales de cada prototipo en un cuadro de 124 mm con el suelo a 42 mm por debajo del centro. El ancho de 58 mm corresponde al cuerpo sin cápsulas. La altura incluye la base y el botón. El perfil acota el fondo de la base y la tabla indica el fondo del cuerpo. Al cambiar de CAD hay que revisar las cotas y regenerar las vistas.

```powershell
npm.cmd run models -- "C:\Proyectos\Hyper_Pilot\hardware\modelos-3d"
# Con el servidor de desarrollo abierto en localhost:5173
npm.cmd run posters
npm.cmd run og
```

El Portátil es el R2.2 y sale de la rama `claude/ecstatic-fermi-w2f1qg` de Hyper_Pilot (commit `afb01b7`). Mientras no esté en `main`, exporta desde esa rama. Al regenerar, `milo.glb` y las vistas `milo-*` solo deben cambiar si cambia Milo. `npm run og` crea `public/og.jpg` con los modelos del momento. Si Playwright no encuentra Chromium, indica su ruta en `CHROMIUM_PATH`.

El exportador lee exclusivamente los STL de `v3.1/montado` y `portatil/r2/montado`. Genera `public/milo.glb` (15 piezas) y `public/portatil.glb` (9). Conserva los nombres de archivo sin extensión y las coordenadas del CAD en mm, Z arriba y frente hacia −Y. Recalcula normales con aristas, suelda y comprime con meshopt. Vuelve a abrir los resultados y comprueba la caja de cada nodo con su transformación, tolerancia 0,02 mm. Los GLB están destinados a este visor que interpreta sus coordenadas en mm.

`src/hardware.js` añade geometrías ilustrativas de la pantalla, placa, conectores, antena y anillo según las cotas del CAD. En el Portátil añade también el pulsador que va bajo el botón, entre los dos brazos del chasis, y la hembra USB-C de la base. Las medidas salen de `portatil_r2.py` y `portatil_cad.py`. No son planos de fabricación. `src/scene.js` orienta el conjunto, aplica los desplazamientos sobre grupos independientes de las transformaciones de compresión y dibuja cada pantalla con su propia textura. En el Portátil, la retirada cotidiana desplaza el cuerpo entero y deja el soporte en el salpicadero. Solo en el despiece se abre la tapa inferior en torno a (0, −18,3, 1,2) mm con −7° y salida de 2 mm en Y. El alojamiento USB de la base sigue en validación.

El progreso se calcula desde la posición de la sección. Hasta el 8 % se ve montado, después se separa el soporte hasta el 38 %, se abren las capas hasta el 76 %, se etiquetan hasta el 88 % y se cierran hasta el 100 %. Con movimiento reducido se usan los botones. El arrastre horizontal y las flechas giran el producto. Las imágenes de carga y las vistas se generan desde esa misma escena. El renderer compartido solo repinta vistas visibles que cambian. Sin WebGL o con ahorro de datos se conservan imágenes, textos y saludo. Las luces de escena sustituyen la descarga HDR de 1,62 MB. La carga inicial separa el carrito del módulo 3D.

## Reserva y puesta en servicio

Las reservas cuestan **1 € por Milo y 2 € por Milo Portátil** (base incluida). Son importes por unidad independientes del precio final y de los planes de la app. El desglose y el total se calculan en `src/reservation.js`. Al cambiar los importes, revisar también el texto estático, metadatos, preguntas frecuentes, precios del servidor y pruebas.

En desarrollo, poner `VITE_RESERVATION_MOCK=success` o `error` en `.env.local` y reiniciar Vite. El simulador intercepta la navegación y no llama a ninguna API. El botón permanece desactivado en la compilación pública.

Ver [Stripe, pruebas y despliegue](docs/produccion.md) para el contrato propuesto, la configuración de GitHub Pages, la verificación en el servidor y la apertura de los cobros.
