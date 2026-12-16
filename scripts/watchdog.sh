#!/usr/bin/env bash
# BOTCRAFT LEGACY — Watchdog externo
#
# Mantiene vivo el bot cuando el hosting no reinicia procesos caídos
# (OptikLink / Pterodactyl, VPS sin systemd, etc.):
#
#   bash scripts/watchdog.sh
#
# - Si el proceso termina (caída, OOM, excepción no controlada, .restart),
#   lo vuelve a arrancar con un retardo que crece si el fallo es inmediato.
# - Guarda la consola completa en logs/botcraft.log.
# - Deja tmp/watchdog.active: main.js lo detecta y sabe que puede reiniciar
#   el proceso de verdad (si no, solo reconecta el socket).
#
# Parar: Ctrl+C o SIGTERM desde el panel. El trap cierra el bot ordenadamente.
set -u

cd "$(dirname "$0")/.." || exit 1

RESTART_DELAY="${RESTART_DELAY:-5}"
MAX_DELAY="${MAX_DELAY:-60}"
LOG_DIR="${LOG_DIR:-logs}"
BOOT_LOG="$LOG_DIR/botcraft.log"

mkdir -p "$LOG_DIR" tmp data

if ! command -v node >/dev/null 2>&1; then
  echo "[watchdog] Node.js no está instalado. Instala Node 20 o superior y vuelve a intentar." >&2
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "[watchdog] node_modules no existe: instalando dependencias..."
  npm install --omit=dev || {
    echo "[watchdog] npm install falló. Revisa la consola y vuelve a intentar." >&2
    exit 1
  }
fi

echo "$$" > tmp/watchdog.active

child=""
stopping=0

stop() {
  stopping=1
  trap - TERM INT
  echo "[watchdog] deteniendo el bot..."
  if [ -n "$child" ] && kill -0 "$child" 2>/dev/null; then
    kill -TERM "$child" 2>/dev/null
    for _ in $(seq 1 20); do
      kill -0 "$child" 2>/dev/null || break
      sleep 1
    done
    kill -KILL "$child" 2>/dev/null
  fi
  rm -f tmp/watchdog.active
  exit 0
}
trap stop TERM INT

delay="$RESTART_DELAY"
starts=0

while [ "$stopping" -eq 0 ]; do
  starts=$((starts + 1))
  started=$(date +%s)
  echo "[watchdog] arranque #$starts · $(date '+%Y-%m-%d %H:%M:%S') · ${RESTART_DELAY}s de espera"
  node index.js "$@" > >(tee -a "$BOOT_LOG") 2>&1 &
  child=$!
  wait "$child"
  code=$?
  child=""

  [ "$stopping" -eq 1 ] && break

  lived=$(( $(date +%s) - started ))
  echo "[watchdog] el bot terminó con código $code tras ${lived}s. Reinicio en ${delay}s."
  if [ "$lived" -lt 25 ]; then
    delay=$(( delay * 2 ))
    [ "$delay" -gt "$MAX_DELAY" ] && delay="$MAX_DELAY"
  else
    delay="$RESTART_DELAY"
  fi
  sleep "$delay"
done

rm -f tmp/watchdog.active
