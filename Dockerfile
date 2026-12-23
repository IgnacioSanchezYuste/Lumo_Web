# syntax=docker/dockerfile:1
# Compila la web con Vite y la sirve con Nginx. Lo usa docker-compose.production.yml.
FROM node:22-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY index.html vite.config.js ./
COPY public public
COPY src src
# Públicas: acaban en el JavaScript de la web. Llegan de las Variables de GitHub Actions.
ARG VITE_WAITLIST_URL VITE_RESERVATIONS_OPEN VITE_LEGAL_URL VITE_PRIVACY_URL VITE_COOKIES_URL VITE_CONTACT_URL VITE_TERMS_URL
RUN npm run build

FROM nginx:1.27-alpine
RUN addgroup -S app -g 10001 && adduser -S app -u 10001 -G app
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/dist /usr/share/nginx/html
USER app
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --start-interval=1s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
CMD ["nginx", "-g", "daemon off;"]
