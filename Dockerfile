FROM node:22-bookworm-slim

WORKDIR /app

# ffmpeg del sistema: stickers animados y audio (ffmpeg-static también trae
# binario, pero el del sistema evita fallos en VPS con musl/arquitecturas raras).
RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg ca-certificates curl \
  && rm -rf /var/lib/apt/lists/*

# Dependencias primero para aprovechar la caché de capas
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY . .

ENV NODE_ENV=production
ENV SESSION_DIR=/app/session
ENV PORT=3000

# La sesión de WhatsApp, la base de datos y los registros deben persistir
# fuera del contenedor
VOLUME ["/app/session", "/app/data", "/app/logs"]

EXPOSE 3000

# Watchdog: reinicia el bot si el proceso termina (también vale
# `docker run --restart unless-stopped`).
CMD ["bash", "scripts/watchdog.sh"]
