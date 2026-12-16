# Subir BOTCRAFT LEGACY a OptikLink (panel Pterodactyl)

OptikLink usa el panel **Pterodactyl** con eggs de Node.js. No hace falta SSH ni
SFTP: se sube un ZIP desde el administrador de archivos y se arranca desde la
consola.

## 1. Preparar el ZIP

Usa `botcraft-legacy-optiklink.zip`, que ya está limpio:

- Incluye: `index.js`, `handler.js`, `config.js`, `lib/`, `plugins/`, `scripts/`,
  `media/`, `test/`, `data/`, `package.json`, `package-lock.json`, `.env.example`.
- Incluye el watchdog: `lib/activity.js`, `lib/watchdog.js` y
  `scripts/watchdog.sh`.
- **No incluye**: `node_modules/` (se instala en el servidor), `session/`
  (contiene tus llaves de WhatsApp) ni `tmp/`. Los registros de
  `data/logs/` se crean solos en el servidor.

## 2. Crear el servidor en OptikLink

1. Entra al dashboard y crea un servidor de tipo **Bot Hosting**.
2. Elige el egg **Node.js** y una versión **20 o superior**.
3. Anota el nombre del servidor; el panel te dará su consola y su file manager.

## 3. Subir el proyecto

1. Abre **File Manager** del servidor.
2. Sube `botcraft-legacy-optiklink.zip`.
3. Clic derecho sobre el ZIP → **Unarchive**.
4. Comprueba que `package.json` e `index.js` queden en la **raíz**, no dentro de
   una subcarpeta.
5. Borra el ZIP después de descomprimir (ocupa espacio del plan gratuito).

## 4. Variables de entorno

En **Startup → Variables** del panel (o crea un `.env` en la raíz con el file
manager) configura:

```
BOT_NUMBER=50369635962
OWNER_NUMBER=tu_numero_sin_+
PREFIX=!#
LOGIN_METHOD=pairing
SESSION_DIR=session
```

- `BOT_NUMBER`: el número del bot, con código de país y sin `+`.
- `OWNER_NUMBER`: tu número, para conservar los comandos de propietario.
- Nunca subas tu `.env` local: contiene datos tuyos.

## 5. Instalar y arrancar (con watchdog)

En la **Console** del panel:

```
npm install
bash scripts/watchdog.sh
```

`scripts/watchdog.sh` arranca el bot y lo vuelve a arrancar solo si el proceso
termina. Si el panel tiene un campo de **comando de inicio**, pon:

```
bash scripts/watchdog.sh
```

O `npm run start:watchdog`. Si el egg solo acepta `index.js` o `npm start`, el
bot igual funciona: el vigilante interno (`lib/watchdog.js`) reconecta el
socket cuando WhatsApp se cae, aunque el proceso solo se reinicia si el
hosting lo hace.

El script:

- Instala `node_modules` si falta.
- Reinicia el proceso 5 s después de una caída (hasta 60 s si cae en bucle).
- Guarda toda la consola en `logs/botcraft.log`.

La consola mostrará un código de **8 dígitos**. En el teléfono del bot:

1. WhatsApp → Ajustes → **Dispositivos vinculados**.
2. **Vincular un dispositivo** → **Vincular con número de teléfono**.
3. Escribe el código.

Cuando aparezca `BOT CONECTADO`, la sesión queda guardada en `session/` del
servidor y no hay que vincular otra vez.

## 6. Si deja de responder: revisar el registro

El bot anota todo en `data/logs/activity.log` (una línea JSON por evento):

- **Cada mensaje recibido**: chat, si es grupo o privado, número y texto.
- **Cada comando**: si se ejecutó (`ok`), si no existía (`desconocido`), si se
  bloqueó por permisos/mantenimiento/cooldown, o si falló con el error.
- **Cada cambio de conexión**: apertura, cierre, código (401, 428…) y motivo.
- **Cada actuación del watchdog** y cada error del proceso.

Desde WhatsApp, el propietario puede verlo sin entrar al panel:

```
!actividad            últimos 15 eventos
!actividad 40         últimos 40
!actividad errores    solo fallos
!actividad conexion   aperturas y caídas
!actividad watchdog   reconexiones y reinicios
```

En el panel, para ver el archivo:

```
tail -n 60 logs/botcraft.log
tail -n 40 data/logs/activity.log
```

Qué significa cada caso:

| Lo que ves | Qué pasó |
| --- | --- |
| No hay mensaje en el registro | El mensaje nunca llegó al bot: sesión cerrada, otra instancia con la misma cuenta o el proceso estaba apagado |
| Hay mensaje, pero no hay comando | El texto no empezó con un prefijo (`! . # /`) o el comando no existe (`desconocido`) |
| `bloqueado` | Falta permiso (owner/admin), el chat está en mantenimiento o el comando está desactivado |
| `error` | El comando falló: el registro trae el mensaje exacto (ffmpeg, red, etc.) |
| `connection close` con 428 | Otra sesión abrió con la misma cuenta o el hosting pausó el proceso |
| `watchdog reconnect/restart` | El vigilante detectó el socket mudo o el proceso caído y actuó |

## 7. Recomendaciones

- No subas `node_modules/`: lo instala el servidor y gasta disco del plan.
- Haz copia de `session/` y `data/` cuando funciones.
- Si mudas el bot de nuevo, cierra el dispositivo viejo en WhatsApp antes de
  vincular el nuevo.
- Nunca ejecutes dos instancias del bot con la misma carpeta `session/`: la
  segunda expulsa a la primera con el error 428. El watchdog está hecho para
  una sola instancia.
- Descarga `data/logs/activity.log` de vez en cuando y bórralo si crece: se
  rota solo al pasar de 4 MB (`activity.log.1`).
- El plan gratuito de OptikLink permite **un servidor por cuenta** y los
  recursos son limitados: si el bot se reinicia mucho, revisa el log de la
  consola.
- Actualizar: reemplaza los archivos por el ZIP nuevo **sin borrar**
  `session/` ni `data/`, luego `npm install` y reinicia.
