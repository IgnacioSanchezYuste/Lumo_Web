# Milo, landing

Landing de reservas de Milo, el copiloto con cara. Vite + Three.js, sin framework.

## En local

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```

## Qué hay dentro

- `index.html`: todo el texto en español (el inglés está en `src/content.js`, diccionario `EN`).
- `src/scene.js`: escena 3D (modelo, despiece, carretera de noche, luces y bloom).
- `src/faces.js`: las caras de Milo dibujadas en canvas, las mismas de la marca.
- `src/main.js`: scroll, viaje, despiece, saludo con tu nombre, formulario y referidos.
- `public/milo.glb`: el modelo montado, sacado de los STL del CAD v2 y comprimido con meshopt.

## Reservas

Se configura con dos variables (ver `.env.example`). Sin ellas la página funciona en modo demo y no envía nada.

- `VITE_BREVO_FORM_URL`: el `action` del formulario de Brevo. Campos que envía: `EMAIL`, `OPT_IN`, `TIPO` (`1eur` o `gratis`), `REF` (código propio), `REF_DE` (quién le invitó), `FIRSTNAME`, `LOCALE`. Crea esos atributos en Brevo.
- `VITE_STRIPE_LINK`: Payment Link de Stripe de 1 €. Como URL de éxito pon `https://TU-DOMINIO/?reserva=ok`.

Ninguna clave secreta va en el frontend: solo la URL pública del formulario y el enlace de pago.

## Publicar

**GitHub Pages**: Settings > Pages > Source: GitHub Actions. Las variables van en Settings > Secrets and variables > Actions > Variables. Cada push a `main` publica.

**VPS (lumo.hyperfocus.es)**: `npm run build` y copia `dist/` a la carpeta del servidor web. Ejemplo con nginx:

```nginx
server {
  server_name lumo.hyperfocus.es;
  root /var/www/milo;
  location ~* \.(js|css|glb|svg|jpg)$ { expires 30d; add_header Cache-Control "public, immutable"; }
}
```
