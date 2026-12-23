# Publicar en milo.hyperfocus.es

Mismo sistema que HyperSellos y Gata ERP: push a `main` → GitHub Actions pasa las pruebas y compila → entra por SSH en el VPS de Hyperfocus → `deploy/scripts/ci-deploy.sh` construye la imagen y cambia el contenedor. Traefik pone el dominio y el certificado. Si fallan las pruebas o la compilación, sigue publicada la versión anterior.

| Qué | Valor |
| --- | --- |
| Carpeta en el VPS | `/opt/hyperfocus/milo-web` |
| Proyecto de Docker | `milo-web` |

**No uses `/opt/hyperfocus/milo` ni el proyecto `milo`:** son el servidor de la app (`milo-api.hyperfocus.es`).

## Preparación, una sola vez

1. **DNS.** En Hostinger, zona `hyperfocus.es`: registro A `milo` → la misma IP que `sellos.hyperfocus.es`. Tiene que resolver antes del primer despliegue, o Let's Encrypt no podrá dar el certificado.
2. **Carpeta.** En el VPS: `git clone https://github.com/IgnacioSanchezYuste/Lumo_Web.git /opt/hyperfocus/milo-web`. El repo es público, así que no hace falta deploy key. Si pasa a privado, habrá que crear una.
3. **Clave para Actions.** `ssh-keygen -t ed25519 -C github-actions-milo-web -f milo_web_actions -N ""`. La pública va en `~/.ssh/authorized_keys` del VPS, con `restrict ` delante. La privada solo se guarda como secreto.
4. **Secretos.** GitHub → Settings → Secrets and variables → Actions → Secrets: `PROD_VPS_HOST`, `PROD_VPS_USER`, `PROD_VPS_SSH_KEY` y `PROD_VPS_PATH` (`/opt/hyperfocus/milo-web`).
5. **Probar.** Actions → «Publicar en milo.hyperfocus.es» → Run workflow, sobre `main`.

Las `VITE_*` se siguen poniendo en las Variables de GitHub. Al cambiarlas, hay que lanzar «Run workflow».

## Volver atrás

`git revert` del cambio y push a `main`. En el VPS, `DEPLOYS.log` dice qué se publicó y cuándo, y `docker logs milo-web-web-1` enseña el registro.

## GitHub Pages

`deploy.yml` sigue publicando también en GitHub Pages, con la dirección canónica apuntando a `milo.hyperfocus.es`. Cuando el dominio funcione, se puede borrar ese archivo y desactivar Pages.
