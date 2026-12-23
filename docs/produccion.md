# Publicar la landing y abrir las reservas

## Qué funciona ahora

La rama `main` publica el contenido de `dist` en GitHub Pages. **El carrito está oculto.** Solo aparece, dentro de `#avisame`, con `VITE_RESERVATIONS_OPEN=true` o con el simulador de desarrollo. Aunque se vea, el botón de pago sigue cerrado: **todavía no se crea un pedido en el servidor ni se acepta dinero.** El simulador no conecta con Stripe. Esta guía describe el trabajo pendiente.

Hay dos flujos separados. La web debe cobrar una reserva por dispositivo con un pago único. La app tiene planes mensuales y su propio Checkout autenticado. Una reserva no debe activar, cambiar ni cancelar una suscripción.

## La lista de aviso

El botón principal de la web lleva a `VITE_WAITLIST_URL`, la página externa donde la gente se apunta. La web no pide ni guarda correos. Configurar la variable en GitHub → Settings → Secrets and variables → Actions → Variables y volver a publicar. Tiene que ser HTTPS y sin credenciales. Si está vacía o no es válida, la sección dice «Aún no hemos abierto la lista», enseña el contacto si lo hay y el botón principal lleva a la demo. Antes de abrirla hace falta la política de privacidad: quien recoja los correos tiene que explicarla.

## 1. Antes de abrir

- [ ] Concretar qué obtiene quien reserva, si se descontará el importe, cuándo procede devolverlo y qué ocurrirá si la campaña de Kickstarter se aplaza o no sale adelante. Explicar cómo se relacionan los dos procesos antes de aceptar dinero.
- [ ] Revisar los datos del responsable, contacto, política de privacidad, cookies, condiciones y texto de aceptación. Mostrar los importes finales aplicables antes del pago. No anunciar un precio del aparato ni una fecha de envío sin confirmarlos.
- [ ] Publicar los cinco destinos HTTPS que correspondan a Milo. En GitHub → Settings → Secrets and variables → Actions → Variables, configurar `VITE_LEGAL_URL`, `VITE_PRIVACY_URL`, `VITE_COOKIES_URL`, `VITE_CONTACT_URL` y `VITE_TERMS_URL`. Ya se pasan a Vite en el flujo de publicación, igual que `VITE_RESERVATIONS_OPEN`. Comprobarlos en la web tras recompilar. Estos enlaces no habilitan el cobro.

## 2. Configurar Stripe en un entorno de pruebas

Crear dos productos de reserva con precios **de pago único** en EUR. Desactivar los cambios de cantidad en Checkout para que coincidan con el pedido guardado.

| Referencia | Concepto | Importe por unidad | Variable propuesta del servidor |
| --- | --- | ---: | --- |
| milo | Reserva Milo | 100 céntimos | RESERVA_MILO_PRICE |
| portatil | Reserva Milo Portátil con base | 200 céntimos | RESERVA_PORTATIL_PRICE |

Guardar los dos identificadores `price_…`, la clave de API de pruebas y el secreto de firma del destino de eventos **solo en el servidor**. La firma usa su propio secreto. Nunca poner secretos en Git, variables `VITE_*` o el navegador. Configurar el envío de justificantes y probarlo.

## 3. Implementar la API y enlazar la web

El enlace antiguo `#precio` lleva ahora a `#avisame`, así que las URL de vuelta siguen valiendo.

GitHub Pages sirve archivos estáticos. Publicar la API en un servidor HTTPS. Se propone este contrato, aún sin implementar.

1. Recibir `POST /reservas/checkout` con `Content-Type: application/json` y una cabecera `Idempotency-Key` por intento. Aceptar solo los orígenes autorizados mediante CORS, incluido el preflight. Aplicar límites de frecuencia y tamaño. Validar idioma `es` o `en`, catálogo exacto, cantidades enteras de 0 a 99 y al menos una unidad. Acordar los límites finales en ambos lados.
2. Persistir el intento y las cantidades con una restricción de unicidad. Reutilizar la misma clave al reintentar el mismo pedido. Rechazar reutilizaciones con un desglose diferente. Calcular en el servidor `100 * milo + 200 * portatil`. No aceptar precios del cliente.
3. Crear una Checkout Session con `mode=payment`, referencia al pedido, identificadores de precio del servidor y solo las líneas positivas. Usar idempotencia también al llamar a Stripe. Dejar que Checkout recoja el correo. Las URLs de retorno se construyen en el servidor sobre la base pública configurada, preservando la subruta. Para Pages son `https://ignaciosanchezyuste.github.io/Lumo_Web/?reserva=ok#precio` y `https://ignaciosanchezyuste.github.io/Lumo_Web/?reserva=cancel#precio`.
4. Guardar la sesión asociada y devolver JSON con el campo `url`. En el adaptador de `mountCart` en `src/reservation.js`, conectar `checkout` al POST con tiempo de espera, control de errores y reintentos. Validar el origen HTTPS de Checkout con la comprobación existente y navegar a la URL completa. Añadir la URL pública de la API y un indicador explícito de apertura a la compilación. Hoy el botón solo admite el simulador local. Adaptar su estado y los textos de disponibilidad al conectar el servicio. Mantener el cierre por defecto y una forma de cerrar nuevas sesiones en el servidor.
5. Registrar `POST /reservas/webhook` como destino independiente en Stripe. Verificar `Stripe-Signature` con el cuerpo original y el secreto de ese destino mediante el SDK oficial. Escuchar `checkout.session.completed` y `checkout.session.expired`. Si se admiten métodos diferidos, gestionar también `checkout.session.async_payment_succeeded` y `checkout.session.async_payment_failed`.
6. Recuperar la sesión y sus líneas desde Stripe. Comparar entorno, pedido, sesión, precios, unidades, moneda y total. Confirmar una sola vez cuando `payment_status=paid`. Deduplicar por evento y por sesión dentro de una transacción. No retroceder un pedido pagado ante eventos atrasados. Registrar los reembolsos y conciliar los importes. La URL de vuelta nunca demuestra el pago. No reconstruir las cantidades a partir del total.

Ejemplo de pedido con un total de **4 €**.

```json
{"quantities":{"milo":2,"portatil":1},"locale":"es"}
```

## 4. Pruebas y apertura

- [ ] En un entorno de pruebas separado, verificar (1, 0) → 1 €, (0, 1) → 2 €, (1, 1) → 3 € y (2, 1) → 4 € (unidades de Milo y Portátil, en ese orden). Comprobar el desglose de Stripe y la base de datos. Probar importes inválidos, doble clic, pago rechazado, autenticación adicional, cancelación, expiración, reintento, retorno manipulado, firma inválida, evento duplicado, pérdida de red y reembolso.
- [ ] Activar la cuenta y revisar verificación, cuenta bancaria, descriptor, marca y soporte. Configurar en modo real los dos precios, la clave con los permisos necesarios, el destino de eventos y su secreto. Los objetos de pruebas y producción son independientes.
- [ ] Publicar y monitorizar primero la API con las reservas cerradas. Usar `npm ci`, `npm test`, `npm run build` y `npm run check` para la web. En el repositorio, Pages debe usar GitHub Actions. Un push a `main` o una ejecución manual de «Publicar en GitHub Pages» compila y despliega. Verificar la URL publicada, los enlaces legales, los importes y los dos idiomas en móvil y escritorio.
- [ ] Abrir cuando se hayan validado los pasos anteriores. Vigilar errores, sesiones sin conciliar y primeras reservas. Si hay desajustes, bloquear nuevas sesiones en la API y desactivar la apertura en la web, manteniendo el webhook para los pagos ya iniciados.

## Documentación oficial

- [Crear una sesión Checkout](https://docs.stripe.com/api/checkout/sessions/create)
- [Procesar el pago una sola vez](https://docs.stripe.com/checkout/fulfillment)
- [Eventos y verificación de firma](https://docs.stripe.com/webhooks)
- [Claves y separación de entornos](https://docs.stripe.com/keys)
- [Lista de puesta en producción](https://docs.stripe.com/get-started/checklist/go-live)
