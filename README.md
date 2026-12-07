# 🛠️ BOTCRAFT LEGACY

Bot de WhatsApp multi-dispositivo construido sobre **Baileys** (fork [baileys-beta / yo-soy-yo-baileys](https://github.com/Andresv27728/baileys-beta)), con vinculación por **Pairing Code de exactamente 8 dígitos**, menú completo con todos los comandos, sistema de plugins y comandos de administración, grupos, descargas, herramientas, juegos, diversión y stickers.

> ⚠️ Proyecto independiente. No está afiliado a WhatsApp LLC ni a Meta. Usa una cuenta propia y bajo tu responsabilidad.

---

## ✅ Estado verificado

Lo siguiente se ejecutó realmente en la máquina donde se construyó el proyecto:

| Comprobación | Resultado |
| --- | --- |
| `npm install` desde cero (solo registro npm + fork por tarball HTTPS, sin SSH) | ✅ instalación completa, sin errores |
| `npm test` (46 comprobaciones sin conectar a WhatsApp) | ✅ 46/46 correctas |
| 5.000 códigos de vinculación generados | ✅ todos `/^\d{8}$/`, únicos |
| Solicitud real de Pairing Code a WhatsApp | ✅ WhatsApp devolvió el código `54927444` (8 dígitos) para `+50370000000` |
| Código guardado en `session/creds.json` | ✅ `pairingCode: "54927444"`, `registered: false` |
| Segundo arranque con sesión registrada | ✅ "Sesión válida encontrada. Conectando sin solicitar un nuevo código" |
| Sticker WebP con EXIF, conversión a PNG y nota de voz OGG | ✅ generados con `sharp` + `ffmpeg` |
| Carga de plugins | ✅ 54 plugins / 163 comandos y alias, sin errores |

**No comprobado (requiere un teléfono real):** completar el ingreso del código en WhatsApp y ver el bot responder mensajes. Ese último paso depende de ti al vincular tu número.

---

## 📋 Requisitos

- **Node.js 20 o superior** (probado en Node 24; el fork de Baileys lo requiere)
- `ffmpeg` (opcional): el paquete `ffmpeg-static` ya incluye un binario; si tu hosting lo bloquea, instala ffmpeg del sistema.
- Una cuenta de WhatsApp activa (se recomienda una cuenta exclusiva para el bot).

---

## 🚀 Instalación

```bash
git clone <tu-repositorio> botcraft-legacy
cd botcraft-legacy
npm install
npm start
```

La primera vez pedirá el **número del bot con código de país** y mostrará el código de 8 dígitos en la consola.

### Panel web de vinculación

Mientras no haya sesión, el bot levanta un panel en `http://localhost:3000` (o el puerto de `PORT`) con un botón **«Generar código nuevo»**. El código aparece al instante y se muestran los segundos que le quedan de validez, de modo que se puede escribir dentro de los ~60 s que da WhatsApp.

> Importante: un segundo código sobre el mismo socket hace que WhatsApp cierre la conexión (error 428). Por eso, al pedir un código nuevo el panel reinicia la sesión (`creds` nuevas) y solicita exactamente un código. El botón ENTER de la terminal y `tmp/newcode` usan el mismo mecanismo.

## Vinculación por Pairing Code (8 dígitos)

1. Ejecuta `npm start` (o `npm run pairing`).
2. Escribe el número con código de país, sin `+`. Ejemplo: `50375638328`.
3. La consola muestra:

```
🔐 CÓDIGO DE VINCULACIÓN
 Número : +50375638328
 Código : 5492-7444   (8 dígitos)
```

4. En el teléfono: **WhatsApp → Dispositivos vinculados → Vincular con número de teléfono** e ingresa `5492-7444`.

Notas del sistema de vinculación:

- El código se genera con `crypto.randomInt` y **siempre tiene 8 dígitos** (nunca 6).
- Se envía a WhatsApp como código personalizado (`requestPairingCode(número, código)`), que Baileys valida con longitud exacta de 8.
- Si el envío falla, se reintenta 3 veces con un código nuevo de 8 dígitos; no se usa ningún formato alternativo.
- La sesión se guarda en `session/` (permisos `700`) y se reutiliza: **si existe una sesión registrada no se vuelve a pedir código**.
- Si WhatsApp cierra la sesión (401), la carpeta se elimina y se pide un nuevo código.
- Reconexión automática con espera progresiva (4 s, 8 s, 12 s… hasta 60 s, máximo 40 intentos).

### Comandos de arranque

```bash
npm start                     # usa sesión o pide Pairing Code
npm run pairing -- 50375638328  # vincula indicando el número
npm run qr                    # vinculación por código QR
npm run reset                 # borra la sesión y vuelve a vincular
npm test                      # pruebas de humo sin WhatsApp
```

En hosting sin terminal interactiva define el número por variable de entorno:

```bash
BOT_NUMBER=50375638328 npm start
```

---

## ☁️ Instalación en hosting Node.js

### Panel / Pterodactyl / VPS

- Runtime: **Node.js 18+**, comando de inicio: `npm start` (o `node index.js`).
- Variables de entorno: al menos `BOT_NUMBER` y `OWNER_NUMBER`.
- La carpeta `session/` debe ser persistente (volumen o disco del servidor), si no, se pedirá un código en cada reinicio.

### Docker

```bash
docker build -t botcraft-legacy .
docker run -d --name botcraft \
  -e BOT_NUMBER=50375638328 \
  -e OWNER_NUMBER=50375638328 \
  -v $(pwd)/session:/app/session \
  botcraft-legacy
```

### Railway / Render / Koyeb

- Build: `npm install`
- Start: `npm start`
- Añade las variables de entorno y un volumen persistente montado en `session/`.

---

## ⚙️ Variables de entorno

Copia `.env.example` como `.env` o configúralas en el panel:

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| `BOT_NUMBER` | Número del bot con código de país | `50375638328` |
| `OWNER_NUMBER` | Propietario(s), separados por coma | `50375638328` |
| `PREFIX` | Prefijos de comandos | `!#` |
| `SESSION_DIR` | Carpeta de sesión | `session` |
| `LOGIN_METHOD` | `auto`, `pairing` o `qr` | `auto` |
| `STICKER_PACK` / `STICKER_AUTHOR` | Firma de stickers | `BOTCRAFT LEGACY` |
| `MAX_WARN` | Advertencias antes de expulsar | `3` |
| `ANTISPAM_MAX` / `ANTISPAM_WINDOW_MS` | Límite de flood | `8` / `10000` |
| `MAX_FILE_MB` | Tamaño máximo de descargas | `64` |
| `YOUTUBE_API` | Proveedor propio de YouTube (opcional) | `https://api.../dl` |
| `PIPED_INSTANCES` | Instancias Piped para YouTube (opcional) | `https://api.piped...` |

El propietario configurado en `config.js` es **+50375638328**.

---

## 🗂️ Estructura

```
botcraft-legacy/
├── index.js              # Punto de entrada
├── main.js               # Conexión, Pairing Code, reconexión y sesión
├── handler.js            # Permisos, antilink, antispam, bienvenidas, despacho
├── config.js             # Identidad, límites y configuración
├── lib/
│   ├── pairing.js        # Generación/validación del código de 8 dígitos
│   ├── serialize.js      # Mensajes de WhatsApp → objeto de comando
│   ├── plugins.js        # Registro, carga y recarga en caliente
│   ├── menu.js           # Menús decorados por categoría
│   ├── database.js       # Persistencia JSON (usuarios, chats, ajustes)
│   ├── sticker.js        # Stickers WebP, PNG, MP3 y notas de voz
│   ├── youtube.js        # Búsqueda y proveedores de descarga
│   ├── functions.js      # Utilidades y validaciones
│   └── print.js          # Banner y consola
├── plugins/              # 54 plugins por categoría (carga automática)
│   ├── main/ owner/ admin/ group/ descargas/
│   ├── herramientas/ juegos/ fun/ stickers/ sistema/
├── test/smoke.js         # Pruebas sin conexión
└── session/              # Sesión de WhatsApp (no se sube al repo)
```

### Crear un plugin

Crea un archivo `.js` dentro de `plugins/<categoría>/`:

```js
export default {
  name: 'hola',
  alias: ['hi'],
  category: 'main',
  desc: 'Saluda',
  usage: 'hola',
  cooldown: 3,
  async run(m, { prefix, isOwner }) {
    await m.reply(`¡Hola! Usa ${prefix}menu`)
  }
}
```

Se carga automáticamente (y se recarga al guardar el archivo). Puedes desactivarlo por grupo con `#plugins off hola`.

Propiedades soportadas: `owner`, `mod`, `premium`, `admin`, `botAdmin`, `group`, `private`, `cooldown`, `hidden`.

---

## 📜 Comandos

### 🏠 Principal (main)

- `#menu` — Menú **completo**: todas las categorías y todos los comandos
- `#menu <categoría>` — Menú detallado de una sola categoría
- `#owner` — Perfil del propietario + tarjeta de contacto (vCard)
- `#info` — Información y estado de BOTCRAFT LEGACY
- `#ping` — Mide la latencia del bot
- `#report <texto>` — Envía un reporte o sugerencia al propietario

### 👑 Propietario (owner)

- `#ban <número|mención> | unban <número> | banlist` — Bloquea o desbloquea usuarios del bot
- `#broadcast <mensaje>` — Envía un mensaje a todos los chats conocidos por el bot
- `#eval <código>` — Evalúa código JavaScript en el bot (solo propietario)
- `#exec <comando>` — Ejecuta un comando del sistema (solo propietario)
- `#owners | addowner 503xxxx | delowner 503xxxx | addmod ... | addprem ...` — Gestiona propietarios, moderadores y usuarios premium
- `#restart` — Reinicia el proceso del bot
- `#setprefix <símbolos>` — Cambia los prefijos de los comandos

### 🛡️ Administración (admin)

- `#antilink <on|off|warn|kick>` — Antienlace del grupo
- `#antispam <on|off|status>` — Control de flood
- `#welcome <on|off>` / `#setwelcome <texto>` — Bienvenidas
- `#goodbye <on|off>` / `#setgoodbye <texto>` — Despedidas

### 👥 Grupos (group)

- `#add 50375638328` — Agrega un número al grupo
- `#desc [nueva descripción]` — Muestra o cambia la descripción
- `#kick @usuario` — Expulsa a un miembro
- `#link | revoke` — Enlace de invitación
- `#mute | unmute` — Cierra o abre el grupo
- `#promote @usuario | demote @usuario` — Administradores
- `#subject [nuevo nombre]` — Nombre del grupo
- `#tagall [mensaje]` — Menciona a todos
- `#warn | unwarn | resetwarn | warnings` — Advertencias

### 📥 Descargas (descargas)

- `#play <nombre o enlace>` — Audio de YouTube
- `#video <nombre o enlace>` — Video MP4 de YouTube
- `#tiktok <enlace>` — Video de TikTok sin marca de agua

### 🧰 Herramientas (herramientas)

- `#base64 encode|decode <texto>`
- `#calc 2+2 | calc sqrt(16)*3`
- `#clima <ciudad>`
- `#hash <algoritmo> <texto>`
- `#ip 8.8.8.8`
- `#password [longitud] [basic|strong|numeric]`
- `#qr <texto o enlace>`
- `#shorturl <enlace>`
- `#translate <idioma> <texto>`
- `#tts <texto>`
- `#wiki <tema>`

### 🎮 Juegos (juegos)

- `#acertijo`, `#adivina`, `#dado`, `#moneda`, `#rps`, `#ruleta`, `#trivia`

### 🎉 Diversión (fun)

- `#8ball`, `#perfil`, `#piropo`, `#rate`, `#ship`, `#top`

### 🩹 Stickers (stickers)

- `#sticker` — Imagen/video/sticker → sticker con firma
- `#take <paquete> | <autor>` — Cambia la firma de un sticker
- `#toimg` — Sticker → PNG

### ⚙️ Sistema (sistema)

- `#plugins [list|info|on|off|reload] <comando>`

---

## 🔐 Seguridad y permisos

- **Propietarios**: `config.owners` + `OWNER_NUMBER`, o `#addowner`.
- **Moderadores** (`mod`) y **premium**: `#addmod`, `#addprem`.
- **Administradores de grupo**: verificados con los metadatos reales del grupo.
- **Antienlace**: elimina enlaces, advierte y expulsa al llegar a `MAX_WARN` (omite administradores y propietarios).
- **Antispam**: ventana de 10 s y 8 mensajes por usuario; elimina y advierte.
- **Anti-LID**: el número real del remitente se toma de `participantPn`/`participantAlt`.
- Los comandos `#exec` y `#eval` son exclusivos del propietario; úsalos con cuidado.

---

## ⚠️ Limitaciones reales

- **YouTube**: los proveedores públicos de YouTube bloquean con frecuencia las IP de hosting. `#play` y `#video` usan búsqueda real (`yt-search`) y una cadena de proveedores; desde esta máquina de compilación YouTube bloqueó la descarga (probado con varias API y con `@distube/ytdl-core`). Puedes configurar `YOUTUBE_API` o `PIPED_INSTANCES` con un proveedor propio. `#tiktok` sí se verificó contra `tikwm.com`.
- **Enlaces de vinculación**: la solicitud y visualización del código de 8 dígitos se comprobó contra los servidores de WhatsApp; completar el vínculo requiere tu teléfono.
- **`#tts` y `#translate`** dependen de los endpoints públicos de Google; se comprobaron al construir el proyecto pero pueden cambiar sin aviso.
- Los comandos de descarga rechazan archivos mayores a `MAX_FILE_MB` (64 MB por defecto).

---

## 🙏 Créditos

- Librería de WhatsApp: [baileys-beta](https://github.com/Andresv27728/baileys-beta) (`yo-soy-yo-baileys`).
- Desarrollo, identidad y comandos: **BOTCRAFT LEGACY**.

Licencia MIT.

## 🎓 BOTCRAFT Academy

16 clases especializadas (arquitectura, instalación en Termux, dependencias, vinculación, stickers, descargas, personalización, grupos, seguridad, producción y comunidad). Cada clase incluye objetivo, requisitos, pasos, consejos, errores comunes, comprobación y tarea.

```
#clase                → clase del día
#clase lista          → temario completo
#clase 3              → clase 3 en texto
#clase 3 video        → video tutorial de la clase 3
```

Los videos están en `media/clases/clase-01.mp4` … `clase-16.mp4` (vertical 1080×1920, ~350 KB cada uno) y se envían como video de WhatsApp. Para regenerarlos:

```
node scripts/build-clase-videos.js        # todas
node scripts/build-clase-videos.js 3      # solo la clase 3
```

El generador usa `sharp` + `ffmpeg` y descarga las fuentes DejaVu en `tmp/fonts` la primera vez.
