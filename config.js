/**
 * CUERVO GÉMINIS BOT ♊ — Configuración principal (Cuervo Géminis)
 * Todos los valores se pueden sobrescribir con variables de entorno
 * (definidas en el panel del hosting o en el archivo .env).
 */
import 'dotenv/config'

const env = process.env

const list = (value) =>
  (value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

const parsePrefixes = (value) => {
  if (!value) return ['!', '/', '.', '#']
  const parsed = [...value]
  return parsed.length ? parsed : ['!', '/', '.', '#']
}

const ownerNumbers = [
  { number: '50375638328', name: 'Owner', role: 'owner' },
  ...list(env.OWNER_NUMBER).map((number) => ({ number, name: 'Owner', role: 'owner' }))
]

const config = {
  // ─── Identidad ────────────────────────────────────────────────
  botName: env.BOT_NAME || 'CUERVO STORE',
  shortName: 'CUERVO STORE',
  version: '1.0.0',
  author: 'Cuervo Géminis 🐦‍⬛♊',
  description: '🐦‍⬛♊ Bot de WhatsApp de Cuervo Géminis con vinculación por Pairing Code y academia para crear tu bot',
  headerEmoji: env.BOT_EMOJI || '🐦‍⬛',
  // Emoji de la marca del bot (menú, cajas, CUERVO SPAM). Se cambia con .setemojibot.
  botEmoji: env.BOT_EMOJI || '♊',
  // Nombre de SPAM SPARKY. Se cambia con .setspamname.
  spamName: env.SPAM_NAME || '𝐂𝐔𝐄𝐑_V𝑂 STORE 𝐒𝐏𝐀𝐌 🐦‍⬛',

  // ─── Acceso ───────────────────────────────────────────────────
  owners: ownerNumbers,
  mods: list(env.MOD_NUMBER),
  premiums: list(env.PREMIUM_NUMBER),
  prefix: parsePrefixes(env.PREFIX),

  // ─── Rutas ────────────────────────────────────────────────────
  sessionDir: env.SESSION_DIR || 'session',
  dataDir: 'data',
  tmpDir: 'tmp',
  pluginDir: 'plugins',
  clasesVideoDir: 'media/clases',

  // ─── Vinculación (Pairing Code) ───────────────────────────────
  pairing: {
    digits: 8, // exactamente 8 dígitos, nunca 6
    number: env.BOT_NUMBER || '',
    requestDelayMs: Number(env.PAIRING_DELAY_MS || 2500),
    maxNumberAttempts: 5,
    // Sin reintentos automáticos: WhatsApp responde 429 (rate-overlimit) y
    // cada reintento alarga el bloqueo. El usuario pide el código a mano.
    maxAttempts: Number(env.PAIRING_MAX_ATTEMPTS || 1),
    // WhatsApp invalida el código de vinculación ~60 s después de generarlo.
    codeLifetimeMs: 60 * 1000,
    // Tiempo mínimo entre códigos. Si WhatsApp ya devolvió 429, el bloqueo
    // se extiende solo. Se persiste en tmp/pairing-attempt.json.
    cooldownMs: Number(env.PAIRING_COOLDOWN_MS || 70 * 1000),
    rateLimitCooldownMs: Number(env.PAIRING_RATE_LIMIT_MS || 60 * 60 * 1000),
    validateNumber: true
  },

  // ─── Conexión ─────────────────────────────────────────────────
  connection: {
    // IMPORTANTE: WhatsApp rechaza la vinculación cuando el companion usa un
    // nombre de dispositivo no estándar ("No se pudo vincular el dispositivo").
    // La identidad de marca vive en los menús, no en el fingerprint del cliente.
    browser: ['Ubuntu', 'Chrome', '22.04.4'],
    markOnlineOnConnect: true,
    // true = WhatsApp envía el historial completo al vincular; así se cargan
    // todos los chats y mensajes (necesario para leer/marcar todo).
    // Por defecto desactivado: sincronizar el historial completo al conectar
    // satura la conexión y provoca cortes (401/428). Actívalo con SYNC_FULL_HISTORY=1.
    syncFullHistory: env.SYNC_FULL_HISTORY === '1',
    reconnectDelayMs: Number(env.RECONNECT_DELAY_MS || 4000),
    maxReconnectAttempts: Number(env.MAX_RECONNECT_ATTEMPTS || 40),
    connectTimeoutMs: Number(env.CONNECT_TIMEOUT_MS || 60000),
    // Tiempo que WhatsApp mantiene viva la ventana de vinculación.
    // El valor por defecto de Baileys (60 s) es demasiado corto para
    // que una persona abra WhatsApp y escriba el código.
    qrTimeout: Number(env.QR_TIMEOUT_MS || 600000)
  },

  // ─── Modo de arranque ─────────────────────────────────────────
  // 'pairing' | 'qr' | 'auto'   (auto = sesión existente o pairing)
  loginMethod: env.LOGIN_METHOD || 'auto',

  // ─── Valores por defecto de cada grupo ────────────────────────
  defaults: {
    antilink: false,
    antilinkAction: 'delete', // delete | warn | kick
    antispam: false,
    welcome: false,
    goodbye: false,
    onlyAdmin: false
  },

  // ─── Tutor con IA (BOTCRAFT IA) ───────────────────────────────
  // Con AI_API_KEY usa un modelo compatible con OpenAI. Sin llave usa el
  // modelo público gratuito; si falla, responde con el curso.
  ai: {
    apiKey: env.AI_API_KEY || '',
    baseUrl: env.AI_BASE_URL || 'https://api.openai.com/v1',
    model: env.AI_MODEL || 'gpt-4o-mini',
    timeoutMs: Number(env.AI_TIMEOUT_MS || 25000),
    cooldownMs: Number(env.AI_COOLDOWN_MS || 4000),
    historyLimit: Number(env.AI_HISTORY || 8),
    // Tamaño del temario que se envía al modelo (en caracteres).
    maxKnowledgeChars: Number(env.AI_KNOWLEDGE_CHARS || 7000),
    maxAnswerChars: Number(env.AI_MAX_CHARS || 3500),
    // Sin llave propia, usa un modelo público compatible con OpenAI.
    // AI_FREE=0 lo apaga y deja solo el buscador del curso.
    free: env.AI_FREE !== '0',
    freeUrl: env.AI_FREE_URL || 'https://text.pollinations.ai/openai',
    freeModel: env.AI_FREE_MODEL || 'openai',
    // Visión: leer capturas de errores. Cualquier API compatible con OpenAI
    // que acepte imágenes. Gemini tiene capa gratis (sin tarjeta).
    visionKey: env.AI_VISION_API_KEY || '',
    visionUrl: env.AI_VISION_URL || 'https://generativelanguage.googleapis.com/v1beta/openai',
    visionModel: env.AI_VISION_MODEL || 'gemini-2.0-flash',
    visionMaxMb: Number(env.AI_VISION_MAX_MB || 8)
  },

  // ─── Diagnóstico ──────────────────────────────────────────────
  activity: {
    // Registro de mensajes, comandos, conexión y errores en
    // data/logs/activity.log. ACTIVITY_LOG=0 lo desactiva.
    enabled: env.ACTIVITY_LOG !== '0'
  },

  watchdog: {
    // Vigila la conexión y reinicia el bot si deja de responder.
    enabled: env.WATCHDOG !== '0',
    intervalMs: Number(env.WATCHDOG_INTERVAL_MS || 30 * 1000),
    // Cada cuánto se comprueba que el socket responde.
    pingEveryMs: Number(env.WATCHDOG_PING_MS || 3 * 60 * 1000),
    // Sin respuesta a los pings durante este tiempo, se reconecta.
    pongTimeoutMs: Number(env.WATCHDOG_PONG_TIMEOUT_MS || 8 * 60 * 1000),
    // Tiempo de gracia antes de forzar una conexión nueva.
    disconnectGraceMs: Number(env.WATCHDOG_GRACE_MS || 90 * 1000),
    // Sin conexión durante este tiempo, se reinicia el proceso.
    offlineRestartMs: Number(env.WATCHDOG_OFFLINE_RESTART_MS || 8 * 60 * 1000),
    // Reconexiones seguidas antes de reiniciar el proceso.
    maxReconnects: Number(env.WATCHDOG_MAX_RECONNECTS || 8),
    // 'auto' reinicia el proceso solo si hay quien lo levante (PM2, systemd,
    // Docker o scripts/watchdog.sh); si no, solo reconecta el socket.
    hardRestart:
      env.WATCHDOG_HARD_RESTART === '1'
        ? true
        : env.WATCHDOG_HARD_RESTART === '0'
          ? false
          : 'auto'
  },

  // ─── Seguridad ────────────────────────────────────────────────
  security: {
    antispamWindowMs: Number(env.ANTISPAM_WINDOW_MS || 10000),
    antispamMaxMessages: Number(env.ANTISPAM_MAX || 8),
    maxWarn: Number(env.MAX_WARN || 3),
    linkPattern: /(https?:\/\/|www\.)[^\s]+|chat\.whatsapp\.com\/[^\s]+/i
  },

  // ─── Unión a grupos ───────────────────────────────────────────
  // El bot y los subbots no se unen a grupos con menos de estos miembros,
  // salvo en nuestros propios grupos (códigos en OWN_GROUP_CODES o el grupo
  // oficial de config.menu.groupUrl).
  groupJoin: {
    minMembers: Number(env.MIN_GROUP_MEMBERS || 10),
    ownCodes: list(env.OWN_GROUP_CODES),
    // Solo el grupo de este enlace (stopGroupCode) se detiene al llegar a
    // 100 miembros: la fábrica deja de llenarlo y se cancela su programación
    // de envíos. Los demás grupos siguen funcionando normal.
    stopGroupCode: env.STOP_GROUP_CODE || 'FpMHHUH0lVD1MuMAb9wl1i',
    fullMembers: Number(env.FULL_GROUP_MEMBERS || 100)
  },

  // ─── Bloqueo de enlaces por número y grupo ───────────────────
  // En el grupo de inviteCode, estos números no pueden mandar enlaces:
  // el bot borra el mensaje y responde solo con el texto indicado.
  linkGuard: {
    inviteCode: 'Jbiqe01LoPl9GJ9jwmTCyx',
    numbers: ['56927308426'],
    message: 'No puedes enviar links',
    // Enlaces de invitación bloqueados dentro de un grupo concreto:
    // si alguien manda uno de estos códigos, el bot borra el mensaje.
    blockedLinks: [
      {
        inviteCode: 'JYk2T1ZjRdXDL1I2Ewa2E3',
        blocked: ['FpMHHUH0lVD1MuMAb9wl1i']
      }
    ]
  },

  // ─── Mensajes del sistema ─────────────────────────────────────
  messages: {
    wait: '⏳ Procesando, un momento...',
    success: '✅ Listo.',
    error: '❌ Ocurrió un error inesperado.',
    onlyOwner: '🚫 Este comando es exclusivo del *propietario* del bot.',
    onlyMod: '🚫 Este comando es exclusivo de los *moderadores*.',
    onlyPremium: '🚫 Este comando es exclusivo de usuarios *premium*.',
    onlyAdmin: '🚫 Necesitas ser *administrador* del grupo para usar este comando.',
    botNotAdmin: '🚫 Necesito ser *administrador* del grupo para hacer eso.',
    onlyGroup: '🚫 Este comando solo funciona en *grupos*.',
    onlyPrivate: '🚫 Este comando solo funciona en *chat privado*.',
    adminNeeded: '🚫 Debes ser administrador del grupo.',
    cooldown: (seconds) => `⏳ Espera *${seconds}s* antes de volver a usar este comando.`
  },

  // ─── Stickers ─────────────────────────────────────────────────
  sticker: {
    packname: env.STICKER_PACK || 'CUERVO GÉMINIS ♊',
    author: env.STICKER_AUTHOR || 'Cuervo Géminis',
    maxVideoSeconds: 7,
    // Duración máxima del audio de un sticker con sonido.
    maxAudioSeconds: Number(env.STICKER_AUDIO_SECONDS || 10)
  },

  // ─── Descargas ────────────────────────────────────────────────
  downloads: {
    timeoutMs: Number(env.DOWNLOAD_TIMEOUT_MS || 45000),
    maxFileMb: Number(env.MAX_FILE_MB || 64),
    // Proveedores públicos de YouTube (se prueban en orden).
    // Instancias públicas verificadas. adminforge devuelve 410 y se retiró.
    pipedInstances: list(env.PIPED_INSTANCES).length
      ? list(env.PIPED_INSTANCES)
      : ['https://api.piped.private.coffee', 'https://pipedapi.ducks.party'],
    // API pública gratuita de YouTube (sin clave): MP3 y MP4 directos.
    // Se puede cambiar con YOUTUBE_FREE o vaciar para desactivarla.
    youtubeFree: env.YOUTUBE_FREE === undefined ? 'https://ytv.xcasper.tech' : env.YOUTUBE_FREE,
    youtubeApi: env.YOUTUBE_API || '',
    tiktokApi: env.TIKTOK_API || 'https://www.tikwm.com/api/',
    // API pública de AnimeAV1 para el comando .av1 (buscador y descargas).
    animeApi: env.ANIME_API || 'https://animeav1.ahmedrangel.com'
  },

  // ─── Menú ─────────────────────────────────────────────────────
  menu: {
    footer: '🐦‍⬛ Cuervo Géminis ♊ 🖤',
    // Enlace opcional del banner. Vacío = solo se envía la imagen, sin enlace.
    bannerUrl: env.BANNER_URL || '',
    // Botones reales (nativeFlow). Se puede desactivar con MENU_BUTTONS=0.
    buttons: env.MENU_BUTTONS !== '0',
    // Canal oficial del bot (botón "Canal oficial").
    channelUrl: env.CHANNEL_URL || 'https://whatsapp.com/channel/0029Vb96OL1AjPXTNXiTxT47',
    // Grupo oficial de la academia: el tutor lo comparte cuando alguien se traba.
    groupUrl: env.GROUP_URL || 'https://chat.whatsapp.com/HhtHXuiEHspHikTCiBmOiv'
  }
}

export default config
