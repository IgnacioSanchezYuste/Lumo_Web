#!/usr/bin/env bash
# Se ejecuta EN EL VPS, en el repo clonado y ya situado en el commit a publicar. Lo lanza GitHub
# Actions (.github/workflows/vps.yml), que también pasa las variables VITE_*. A mano saldría sin
# ellas: para repetir una publicación usa «Run workflow».
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/../.."
# -p explícito: `milo` a secas es el servidor de la app.
COMPOSE=(docker compose -p milo-web -f docker-compose.production.yml)

echo "[deploy] $(date -Iseconds) Desplegando $(git log -1 --oneline)"
# Si la compilación falla, se para aquí y sigue en marcha la versión anterior.
"${COMPOSE[@]}" build

if ! "${COMPOSE[@]}" up -d --wait --wait-timeout 90; then
  echo "[deploy] La web no responde. Últimas líneas del registro:" >&2
  "${COMPOSE[@]}" logs --tail 50 web >&2
  exit 1
fi

# Solo las capas sin nombre de compilaciones anteriores (el disco es compartido).
docker image prune -f >/dev/null || true

echo "$(date -Iseconds) $(git log -1 --format='%H %s')" >> DEPLOYS.log
echo "[deploy] OK"
