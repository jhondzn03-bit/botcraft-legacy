# 🚀 Desplegar BOTCRAFT LEGACY en un VPS

Guía para dejar el bot corriendo 24/7 en un servidor propio (Ubuntu/Debian).
Elige **una** de las tres opciones: Docker (recomendada), PM2 o systemd.

## Requisitos del servidor

| Recurso | Mínimo | Recomendado |
|---|---|---|
| CPU | 1 vCPU | 2 vCPU |
| RAM | 1 GB | 2 GB |
| Disco | 8 GB | 20 GB |
| SO | Ubuntu 22.04 / 24.04, Debian 12 | igual |
| Software | Docker + Compose **o** Node.js 20/22 | Node 22 LTS |

> El bot mantiene una conexión WebSocket permanente con WhatsApp: **no sirve**
> para hosting serverless (Vercel/Netlify/Workers). Necesita proceso persistente.

---

## 1) Subir el proyecto

Desde tu PC, dentro de la carpeta del proyecto:

```bash
rsync -avz --exclude node_modules --exclude session --exclude data --exclude .env \
  ./ usuario@IP_DEL_VPS:/opt/botcraft-legacy/
```

O con Git (si lo subes a un repositorio privado):

```bash
ssh usuario@IP_DEL_VPS
sudo git clone https://github.com/TU_USUARIO/botcraft-legacy.git /opt/botcraft-legacy
```

Crea el `.env` **en el servidor** (nunca lo subas al repositorio):

```bash
cd /opt/botcraft-legacy
cp .env.example .env
nano .env      # BOT_NUMBER, OWNER_NUMBER, PREFIX, etc.
```

---

## 2) Opción A — Docker (recomendada)

```bash
# Instalar Docker (una sola vez)
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER && newgrp docker

cd /opt/botcraft-legacy
docker compose up -d --build
docker compose logs -f
```

La sesión de WhatsApp y la base de datos quedan en volúmenes nombrados
(`botcraft-session`, `botcraft-data`), así que sobreviven a reinicios y a
`docker compose up --build`.

Comandos útiles:

```bash
docker compose ps
docker compose restart
docker compose down            # detener (la sesión se conserva)
docker compose logs --tail=100
```

### Vincular el número en el VPS

El panel de vinculación escucha en el puerto 3000. **No lo abras a Internet**;
usa un túnel SSH desde tu PC:

```bash
ssh -L 3000:127.0.0.1:3000 usuario@IP_DEL_VPS
```

Luego abre `http://localhost:3000`, pulsa **«Generar código nuevo»** y escribe
el código en WhatsApp (Dispositivos vinculados → Vincular con número) en menos
de 60 segundos. Al vincular, el panel se cierra solo.

Alternativa sin panel: `docker compose exec botcraft node index.js --pairing 50369635962`
y lee el código en la terminal.

---

## 3) Opción B — PM2 (sin Docker)

```bash
sudo apt update && sudo apt install -y curl ffmpeg
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

cd /opt/botcraft-legacy
npm ci --omit=dev
mkdir -p logs
sudo npm i -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup            # ejecuta el comando que imprime
```

Vinculación: `pm2 logs botcraft-legacy` y usa el panel con túnel SSH, o
`node index.js --pairing 50369635962`.

---

## 4) Opción C — systemd (sin Docker, sin PM2)

```bash
sudo apt update && sudo apt install -y nodejs npm ffmpeg   # Node 20+
sudo useradd --system --create-home --shell /usr/sbin/nologin botcraft
sudo mkdir -p /opt/botcraft-legacy
sudo chown -R botcraft:botcraft /opt/botcraft-legacy

cd /opt/botcraft-legacy
sudo -u botcraft npm ci --omit=dev

sudo cp deploy/botcraft-legacy.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now botcraft-legacy
sudo systemctl status botcraft-legacy
journalctl -u botcraft-legacy -f
```

---

## 5) Firewall y seguridad

```bash
sudo ufw allow OpenSSH
sudo ufw enable
# NO abras 3000: el panel se usa por túnel SSH.
```

- El panel de vinculación **no tiene contraseña** (solo existe mientras la
  cuenta no está vinculada). Mantenlo en `127.0.0.1` o detrás del túnel.
- `.env` y `session/` contienen credenciales: permisos `600`, nunca en Git.
- Si expones el panel con Nginx, añade autenticación básica y HTTPS.

---

## 6) Actualizar el bot

```bash
cd /opt/botcraft-legacy
git pull                     # o vuelve a subir con rsync
docker compose up -d --build # Opción A
# Opción B: npm ci --omit=dev && pm2 restart botcraft-legacy
# Opción C: sudo -u botcraft npm ci --omit=dev && sudo systemctl restart botcraft-legacy
```

La sesión se conserva: no hay que volver a vincular.

## 7) Copias de seguridad

```bash
# Docker
docker run --rm -v botcraft-session:/s -v botcraft-data:/d -v $PWD/backup:/b alpine \
  tar czf /b/botcraft-$(date +%F).tar.gz -C / s d

# PM2 / systemd
tar czf ~/botcraft-$(date +%F).tar.gz session data
```

---

## 8) Problemas frecuentes

| Síntoma | Causa / solución |
|---|---|
| `428 Connection Terminated by Server` | Se pidió un segundo código sobre el mismo socket. Usa el botón del panel (reinicia sesión) y pide **un** código por intento. |
| `401 Connection Failure` al vincular | Código caducado (60 s), número distinto al del teléfono o demasiados intentos seguidos. Espera unos minutos y reintenta. |
| El panel no abre | Falta el túnel (`ssh -L 3000:127.0.0.1:3000 ...`) o el contenedor no arrancó (`docker compose logs`). |
| `ffmpeg not found` | `sudo apt install -y ffmpeg` (Docker ya lo incluye). |
| Error de `sharp` en ARM | Usa la imagen oficial `node:22-bookworm-slim` (incluida) o `npm rebuild sharp`. |
| Se reinicia solo cada poco | Sesión corrupta: detén, borra `session/` y vuelve a vincular. Revisa RAM (`free -h`). |
| El bot deja de responder tras días | `docker compose restart` o `pm2 restart`; revisa `max_memory_restart` y logs. |

---

## 9) Verificación rápida

```bash
# Proceso vivo
docker compose ps          # o: pm2 status | systemctl status botcraft-legacy
# Logs
docker compose logs --tail=50
# Estado del vínculo (mientras no hay sesión)
curl -s http://127.0.0.1:3000/api/status
```

Con la sesión vinculada, envía `#ping` y `#menu` al bot desde otro teléfono.
