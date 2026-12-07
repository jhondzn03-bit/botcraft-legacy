/**
 * BOTCRAFT LEGACY — Configuración principal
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
  botName: env.BOT_NAME || 'BOTCRAFT LEGACY',
  shortName: 'BOTCRAFT',
  version: '1.0.0',
  author: 'BOTCRAFT',
  description: 'Bot de WhatsApp multi-dispositivo con vinculación por Pairing Code',
  headerEmoji: '🛠️',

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
    syncFullHistory: false,
    reconnectDelayMs: Number(env.RECONNECT_DELAY_MS || 4000),
    maxReconnectAttempts: Number(env.MAX_RECONNECT_ATTEMPTS || 40),
    connectTimeoutMs: Number(env.CONNECT_TIMEOUT_MS || 300000),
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

  // ─── Seguridad ────────────────────────────────────────────────
  security: {
    antispamWindowMs: Number(env.ANTISPAM_WINDOW_MS || 10000),
    antispamMaxMessages: Number(env.ANTISPAM_MAX || 8),
    maxWarn: Number(env.MAX_WARN || 3),
    linkPattern: /(https?:\/\/|www\.)[^\s]+|chat\.whatsapp\.com\/[^\s]+/i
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
    packname: env.STICKER_PACK || 'BOTCRAFT LEGACY',
    author: env.STICKER_AUTHOR || 'BOTCRAFT',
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
      : [
          'https://api.piped.private.coffee',
          'https://api.piped.projectsegfau.lt',
          'https://pipedapi.ducks.party'
        ],
    youtubeApi: env.YOUTUBE_API || '',
    tiktokApi: env.TIKTOK_API || 'https://www.tikwm.com/api/'
  },

  // ─── Menú ─────────────────────────────────────────────────────
  menu: {
    footer: 'Bot de WhatsApp',
    bannerUrl: env.BANNER_URL || 'https://github.com'
  }
}

export default config
