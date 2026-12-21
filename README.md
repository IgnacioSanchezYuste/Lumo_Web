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
- `public/app/` contiene capturas recortadas de la cuenta Demo con datos simulados y un MP4 H.264 sin audio bajo demanda. La ficha queda en pantalla al final para permitir su lectura. Hay tres vistas en la galería. Inicio e historial están disponibles como material de reserva. No hay grabación del acceso a la cuenta. Las capturas son de la interfaz española también al cambiar de idioma.
- La vista previa social usa `public/og.jpg` y el HTML inicial en español. Los metadatos cambian al seleccionar inglés en el navegador. Los robots que no ejecutan JS reciben el español. Validar la URL absoluta de la imagen social cuando se confirme el dominio.

## Prototipos

El modelo elegido se desplaza entre la portada, el viaje, el saludo y el despiece. En el resto del recorrido se coloca junto al logo y enlaza al saludo. `src/motion.js` controla el movimiento, el giro y la mirada. Arrastra en horizontal para completar vueltas y en vertical con el ratón para inclinar. En móvil se puede inclinar con los botones del saludo y del despiece sin interferir con el desplazamiento de la página. Con el teclado, usa las cuatro flechas y la tecla Inicio para centrar. El movimiento reducido elimina la inercia, la transición entre secciones y la animación automática de las caras.

La sección `#ficha` usa vistas ortográficas del conjunto montado. `src/dimensions.js` coloca las cotas nominales de cada prototipo en un cuadro de 124 mm con el suelo a 42 mm por debajo del centro. El ancho de 58 mm corresponde al cuerpo sin cápsulas. La altura incluye la base y el botón. El perfil acota el fondo de la base y la tabla indica el fondo del cuerpo. Al cambiar de CAD hay que revisar las cotas y regenerar las vistas.

```powershell
npm.cmd run models -- "C:\Proyectos\Hyper_Pilot\hardware\modelos-3d"
# Con el servidor de desarrollo abierto en localhost:5173
npm.cmd run posters
```

El exportador lee exclusivamente los STL de `v3.1/montado` y `portatil/r2/montado`. Genera `public/milo.glb` (15 piezas) y `public/portatil.glb` (9). Conserva los nombres de archivo sin extensión y las coordenadas del CAD en mm, Z arriba y frente hacia −Y. Recalcula normales con aristas, suelda y comprime con meshopt. Vuelve a abrir los resultados y comprueba la caja de cada nodo con su transformación, tolerancia 0,02 mm. Los GLB están destinados a este visor que interpreta sus coordenadas en mm.

`src/hardware.js` añade geometrías ilustrativas de la pantalla, placa, conectores, antena y anillo según las cotas del CAD. No son planos de fabricación. `src/scene.js` orienta el conjunto, aplica los desplazamientos sobre grupos independientes de las transformaciones de compresión y dibuja cada pantalla con su propia textura. En el Portátil, la retirada cotidiana desplaza el cuerpo entero y deja el soporte en el salpicadero. Solo en el despiece se abre la tapa inferior en torno a (0, −18,3, 1,2) mm con −7° y salida de 2 mm en Y. El alojamiento USB de la base sigue en validación.

El progreso se calcula desde la posición de la sección. Hasta el 8 % se ve montado, después se separa el soporte hasta el 38 %, se abren las capas hasta el 76 %, se etiquetan hasta el 88 % y se cierran hasta el 100 %. Con movimiento reducido se usan los botones. El arrastre horizontal y las flechas giran el producto. Las imágenes de carga y las vistas se generan desde esa misma escena. El renderer compartido solo repinta vistas visibles que cambian. Sin WebGL o con ahorro de datos se conservan imágenes, textos y saludo. Las luces de escena sustituyen la descarga HDR de 1,62 MB. La carga inicial separa el carrito del módulo 3D.

## Reserva y puesta en servicio

En desarrollo se puede poner `VITE_RESERVATION_MOCK=success` o `error` en .env.local y reiniciar Vite. El simulador intercepta la navegación, no llama a ninguna API y no indica que se haya pagado. Vacío mantiene el botón desactivado. No hay Brevo, lista gratuita, referidos ni envío de EMAIL, FIRSTNAME, TIPO, REF, REF_DE o LOCALE. Ninguna clave privada debe ir en VITE_*.

Contrato **propuesto**, todavía sin servicio conectado. Crear un endpoint específico, por ejemplo `POST /reservas/checkout`, separado del Checkout autenticado de suscripciones. El cuerpo JSON para dos Milos y un Portátil sería

```json
{"quantities":{"milo":2,"portatil":1},"locale":"es"}
```

1. El servidor valida las claves del catálogo, el idioma es/en, las cantidades enteras no negativas y la suma positiva. El límite provisional del navegador es 99 por modelo. Acordar y aplicar los límites definitivos también en servidor.
2. Asociar una clave de idempotencia a cada intento de pedido y reutilizarla al reintentar el mismo intento. Guardar identificador, desglose y estado antes de abrir Checkout. Calcular el importe en servidor. Crear una sesión Stripe en modo payment con un precio único de 100 céntimos EUR por modelo y solo las líneas positivas. El ejemplo suma 300 céntimos. La base está incluida. Stripe recoge el correo una sola vez.
3. Responder con JSON `{ "url": "…" }` de la sesión HTTPS. Conectar el adaptador de `checkout` y validar el origen de Stripe. Mantener sus parámetros sin añadir nombre ni correo. Gestionar errores HTTP y tiempos de espera y permitir reintentos. Volver a la landing de la subruta con `?reserva=cancel#precio` o `?reserva=ok#precio`. Ninguna URL acredita el cobro.
4. Reconciliar mediante eventos firmados en servidor, deduplicar eventos y comprobar sesión, moneda, líneas, importe y estado efectivo del pago. Nunca reconstruir las cantidades a partir del total. Sin verificación de servidor, remitir al justificante de Stripe.

Antes de habilitar dinero real faltan el servicio, los dos precios y el destino del pago único probados, la conciliación, las condiciones aprobadas de reserva, identidad y contacto del responsable, privacidad y destinos de aviso legal, privacidad, cookies, contacto y condiciones. Configurar las cinco URL HTTPS de .env.example como variables de compilación. Se omiten los enlaces sin destino válido. Añadirlos por sí solo no activa pagos. El precio final de ambos dispositivos permanece pendiente. Los planes mensuales previstos se muestran por separado y no se contratan aquí.
