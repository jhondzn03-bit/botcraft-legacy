/**
 * Temas de grupo (fondo y burbujas) usando el mensaje de protocolo
 * CHAT_THEME_SETTING de WhatsApp. Basado en el helper de Lyncx Baileys.
 */
import crypto from 'node:crypto'
import { proto, prepareWAMessageMedia } from 'yo-soy-yo-baileys'

export const COLOR_PRESETS = {
  pink: { hex: 'ff69b4', theme: 'Pink@Minimal' },
  rosa: { hex: 'ff69b4', theme: 'Pink@Minimal' },
  red: { hex: 'e74c3c', theme: 'Red@Minimal' },
  rojo: { hex: 'e74c3c', theme: 'Red@Minimal' },
  emerald: { hex: '2ecc71', theme: 'Emerald@Minimal' },
  verde: { hex: '2ecc71', theme: 'Emerald@Minimal' },
  green: { hex: '2ecc71', theme: 'Emerald@Minimal' },
  'royal-blue': { hex: '1e90ff', theme: 'Royal-Blue@Minimal' },
  blue: { hex: '1e90ff', theme: 'Royal-Blue@Minimal' },
  azul: { hex: '1e90ff', theme: 'Royal-Blue@Minimal' },
  'tyrian-purple': { hex: '9b59b6', theme: 'Tyrian-Purple@Minimal' },
  purple: { hex: '9b59b6', theme: 'Tyrian-Purple@Minimal' },
  morado: { hex: '9b59b6', theme: 'Tyrian-Purple@Minimal' },
  black: { hex: '121212', theme: 'Default-Mono@Minimal' },
  negro: { hex: '121212', theme: 'Default-Mono@Minimal' },
  white: { hex: 'f5f6fa', theme: 'Cream@Minimal' },
  blanco: { hex: 'f5f6fa', theme: 'Cream@Minimal' },
  yellow: { hex: 'f1c40f', theme: 'Lemon@Minimal' },
  amarillo: { hex: 'f1c40f', theme: 'Lemon@Minimal' },
  orange: { hex: 'e67e22', theme: 'Sunset-Orange@Minimal' },
  naranja: { hex: 'e67e22', theme: 'Sunset-Orange@Minimal' },
  cyan: { hex: '00ffff', theme: 'Merino-Teal@Minimal' },
  turquoise: { hex: '1abc9c', theme: 'Merino-Teal@Minimal' },
  brown: { hex: '795548', theme: 'Brown@Minimal' },
  marron: { hex: '795548', theme: 'Brown@Minimal' },
  lime: { hex: '00ff00', theme: 'Lime@Minimal' },
  navy: { hex: '000080', theme: 'Dark-Cerulean@Minimal' }
}

/** Esquemas oficiales que acepta el comando .them preset */
export const THEME_PRESETS = {
  default: 'Default@Minimal',
  emerald: 'Emerald@Minimal',
  pink: 'Pink@Minimal',
  red: 'Red@Minimal',
  'royal-blue': 'Royal-Blue@Minimal',
  'tyrian-purple': 'Tyrian-Purple@Minimal',
  'whatsapp-green': 'WhatsApp-Green@Minimal'
}

const toArgb = (hex) => (0xff000000 | Number.parseInt(hex, 16)) >>> 0

const makePadding = (buffer) => {
  const length = (crypto.randomBytes(1)[0] & 0x0f) + 1
  return Buffer.concat([buffer, Buffer.alloc(length, length)])
}

export const parseColor = (value) => {
  const key = String(value || '').replace(/^#/, '').toLowerCase()
  if (COLOR_PRESETS[key]) return COLOR_PRESETS[key]
  if (/^[0-9a-f]{6}$/i.test(key)) return { hex: key, theme: null }
  return null
}

export const resolveBubble = (value) => {
  const key = String(value || '').replace(/^#/, '').toLowerCase()
  if (COLOR_PRESETS[key]?.theme) return COLOR_PRESETS[key].theme
  if (/@(Minimal|Tonal)$/i.test(String(value || ''))) return String(value)
  return null
}

const silentLogger = {
  trace() {},
  debug() {},
  info() {},
  warn() {},
  error() {},
  fatal() {},
  child() {
    return silentLogger
  }
}

/**
 * Aplica un tema al grupo.
 * options: { type: 'color'|'preset'|'bubble'|'image'|'reset', color, dark, bubble, image, dimLevel, noDoodle }
 */
export const applyGroupTheme = async (conn, groupJid, options = {}) => {
  if (!groupJid || typeof groupJid !== 'string') throw new Error('Grupo inválido.')
  if (!proto?.Message?.encode) throw new Error('Proto de WhatsApp no disponible.')
  if (typeof conn.sendNode !== 'function') throw new Error('Este socket no permite enviar temas.')
  if (typeof conn.groupMetadata !== 'function') throw new Error('No se pudo leer el grupo.')
  if (!conn.signalRepository?.encryptGroupMessage) {
    throw new Error('El socket no tiene cifrado de grupo disponible.')
  }

  const { type = 'color', color, dark, bubble, image, noDoodle = false, dimLevel = 0.15 } = options
  const themeSetting = { settingTimestampMs: Date.now() }
  let description = ''

  if (bubble) {
    const scheme = resolveBubble(bubble)
    if (!scheme) {
      throw new Error(`Color de burbujas inválido: *${bubble}*. Usa *.them list*.`)
    }
    themeSetting.colorSchemeId = scheme
  }

  if (type === 'reset') {
    themeSetting.clearTheme = true
    description = 'Tema restablecido al de WhatsApp'
  } else if (type === 'preset') {
    const scheme = THEME_PRESETS[String(color || '').toLowerCase()]
    if (!scheme) throw new Error(`Esquema inválido: *${color}*. Usa *.them list*.`)
    themeSetting.colorSchemeId = scheme
    description = `Esquema oficial *${color}*`
  } else if (type === 'bubble') {
    description = `Color de burbujas *${bubble}*`
  } else if (type === 'image') {
    if (!image || !Buffer.isBuffer(image)) throw new Error('La imagen de fondo no es válida.')
    if (typeof conn.waUploadToServer !== 'function') {
      throw new Error('El socket no puede subir imágenes.')
    }
    const level = Number.isFinite(dimLevel) ? Math.min(Math.max(dimLevel, 0), 1) : 0.15
    const prepared = await prepareWAMessageMedia(
      { image: image },
      {
        logger: conn.logger || silentLogger,
        userJid: conn.user?.id,
        upload: conn.waUploadToServer,
        options: {},
        mediaTypeOverride: 'image'
      }
    )
    const uploaded = prepared?.imageMessage
    if (!uploaded?.directPath || !uploaded?.mediaKey || !uploaded?.fileEncSha256 || !uploaded?.fileSha256) {
      throw new Error('No se pudo subir la imagen de fondo.')
    }
    themeSetting.customImage = {
      directPath: uploaded.directPath,
      mediaKey: uploaded.mediaKey,
      fileEncSha256: uploaded.fileEncSha256,
      fileSha256: uploaded.fileSha256,
      dimLevel: level
    }
    description = 'Fondo personalizado con tu imagen'
  } else if (type === 'color') {
    if (!color) throw new Error('Falta el color.')
    const light = parseColor(color)
    if (!light) throw new Error(`Color inválido: *${color}*. Usa *.them list*.`)
    const darkColor = parseColor(dark || color) || light
    if (!bubble && light.theme) themeSetting.colorSchemeId = light.theme
    themeSetting.solidColor = {
      backgroundLightArgb: toArgb(light.hex),
      backgroundDarkArgb: toArgb(darkColor.hex),
      colorLight: `#${light.hex}`,
      colorDark: `#${darkColor.hex}`,
      isDoodleEnabled: !noDoodle
    }
    description = `Fondo #${light.hex}` + (themeSetting.colorSchemeId ? ` y burbujas *${themeSetting.colorSchemeId}*` : '')
  } else {
    throw new Error('Tipo de tema desconocido.')
  }

  const metadata = await conn.groupMetadata(groupJid)
  const user = conn.user || {}
  const addressingMode = metadata?.addressingMode || 'lid'
  const meId = addressingMode === 'lid' && user.lid ? user.lid : user.id
  if (!meId) throw new Error('No se encontró la identidad del bot.')

  const messageBytes = proto.Message.encode({
    protocolMessage: {
      type: proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING,
      chatThemeSetting: themeSetting
    }
  }).finish()

  const encrypted = await conn.signalRepository.encryptGroupMessage({
    group: groupJid,
    data: makePadding(Buffer.from(messageBytes)),
    meId
  })

  const stanzaId = `3EB0${crypto.randomBytes(8).toString('hex').toUpperCase()}`
  await conn.sendNode({
    tag: 'message',
    attrs: {
      id: stanzaId,
      to: groupJid,
      type: 'media',
      addressing_mode: addressingMode
    },
    content: [
      {
        tag: 'enc',
        attrs: { v: '2', type: 'skmsg', mediatype: 'chat_theme' },
        content: encrypted.ciphertext
      }
    ]
  })

  return { success: true, description }
}
