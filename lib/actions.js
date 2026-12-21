/**
 * Acciones de anime con GIF animado (abrazar, besar, bailar…).
 * Usa las APIs públicas gratuitas nekos.best y otakugifs.xyz (sin clave).
 * El GIF se convierte a MP4 para que WhatsApp lo reproduzca animado.
 */
import config from '../config.js'
import { getBuffer, mentionJid, resolveTargetJid } from './functions.js'
import { gifToMp4 } from './sticker.js'

// nekos.best exige un User-Agent propio; el navegador genérico recibe 403.
const API_UA = `BOTCRAFT-LEGACY/${config.version} (WhatsApp bot; https://github.com/jhondzn03-bit/botcraft-legacy)`

export const ACTIONS = {
  abrazar: {
    api: 'hug',
    emoji: '🤗',
    target: true,
    text: (a, b) => `${a} le da un gran abrazo a ${b}`,
    aliases: ['hug', 'abrazo', 'abrazos']
  },
  besar: {
    api: 'kiss',
    emoji: '💋',
    target: true,
    text: (a, b) => `${a} le da un beso a ${b}`,
    aliases: ['kiss', 'beso', 'besos']
  },
  acariciar: {
    api: 'pat',
    emoji: '🫶',
    target: true,
    text: (a, b) => `${a} acaricia la cabeza de ${b}`,
    aliases: ['pat', 'caricia', 'mimo', 'mimos']
  },
  cachetada: {
    api: 'slap',
    emoji: '👋',
    target: true,
    text: (a, b) => `${a} le da una cachetada a ${b}`,
    aliases: ['slap', 'bofetada', 'manotazo']
  },
  golpear: {
    api: 'punch',
    emoji: '👊',
    target: true,
    text: (a, b) => `${a} le da un puñetazo a ${b}`,
    aliases: ['punch', 'golpe', 'puñetazo']
  },
  patear: {
    api: 'kick',
    emoji: '🦵',
    target: true,
    text: (a, b) => `${a} le da una patada a ${b}`,
    aliases: ['patada']
  },
  morder: {
    api: 'bite',
    emoji: '😋',
    target: true,
    text: (a, b) => `${a} muerde a ${b}`,
    aliases: ['bite', 'mordida']
  },
  tocar: {
    api: 'poke',
    emoji: '👉',
    target: true,
    text: (a, b) => `${a} le toca a ${b}`,
    aliases: ['poke', 'pinchar']
  },
  acurrucarse: {
    api: 'cuddle',
    emoji: '🥰',
    target: true,
    text: (a, b) => `${a} se acurruca con ${b}`,
    aliases: ['cuddle', 'acurrucar']
  },
  chocar: {
    api: 'highfive',
    emoji: '🙌',
    target: true,
    text: (a, b) => `${a} choca los cinco con ${b}`,
    aliases: ['highfive', 'chocalas']
  },
  bailar: {
    api: 'dance',
    emoji: '💃',
    solo: true,
    text: (a) => `${a} se pone a bailar`,
    aliases: ['dance', 'baile']
  },
  feliz: {
    api: 'happy',
    emoji: '😄',
    solo: true,
    text: (a) => `${a} está muy feliz`,
    aliases: ['happy', 'alegre']
  },
  enojado: {
    api: 'angry',
    emoji: '😠',
    solo: true,
    text: (a) => `${a} está enojado`,
    aliases: ['angry', 'enojada', 'enojo']
  },
  aburrido: {
    api: 'bored',
    emoji: '🥱',
    solo: true,
    text: (a) => `${a} está aburrido`,
    aliases: ['bored', 'aburrida']
  },
  dormir: {
    api: 'sleep',
    emoji: '😴',
    solo: true,
    text: (a) => `${a} se quedó dormido`,
    aliases: ['sleep', 'dormido']
  },
  sonrojarse: {
    api: 'blush',
    emoji: '😳',
    solo: true,
    text: (a) => `${a} se sonrojó`,
    aliases: ['blush', 'sonrojar', 'sonrojo']
  },
  guiñar: {
    api: 'wink',
    emoji: '😉',
    solo: true,
    text: (a) => `${a} te guiñó un ojo`,
    aliases: ['wink', 'guino']
  },
  sonreir: {
    api: 'smile',
    emoji: '😊',
    solo: true,
    text: (a) => `${a} sonríe`,
    aliases: ['smile', 'sonrisa']
  },
  saludar: {
    api: 'wave',
    emoji: '👋',
    solo: true,
    text: (a) => `${a} saluda`,
    aliases: ['wave', 'hola']
  },
  pensar: {
    api: 'think',
    emoji: '🤔',
    solo: true,
    text: (a) => `${a} está pensando`,
    aliases: ['think', 'pensando']
  },
  bostezar: {
    api: 'yawn',
    emoji: '🥱',
    solo: true,
    text: (a) => `${a} bostezó`,
    aliases: ['yawn']
  },
  llorar: {
    api: 'cry',
    emoji: '😢',
    solo: true,
    text: (a) => `${a} está llorando`,
    aliases: ['cry', 'llanto']
  },
  reir: {
    api: 'laugh',
    emoji: '😂',
    solo: true,
    text: (a) => `${a} se está riendo`,
    aliases: ['laugh', 'risa']
  },
  waifu: {
    api: 'waifu',
    emoji: '🌸',
    solo: true,
    text: (a) => `Waifu para ${a}`,
    aliases: ['husbando']
  },
  neko: {
    api: 'neko',
    emoji: '🐱',
    solo: true,
    text: (a) => `Neko para ${a}`,
    aliases: ['gatoanime']
  }
}

// Acciones extra (juegos) que no se cuentan como acciones de anime.
const EXTRA_ACTIONS = {
  gay: {
    api: 'kiss',
    emoji: '🏳️‍🌈',
    target: true,
    text: (a, b) => `${a} y ${b} son la pareja gay del grupo`,
    aliases: []
  },
  lesbiana: {
    api: 'kiss',
    emoji: '🌈',
    target: true,
    text: (a, b) => `${a} y ${b} son la pareja lésbica del grupo`,
    aliases: ['lesbi']
  },
  triste: {
    api: 'cry',
    emoji: '😢',
    solo: true,
    text: (a) => `${a} está muy triste`,
    aliases: ['sad']
  },
  matar: {
    api: 'slap',
    emoji: '💀',
    target: true,
    text: (a, b) => `${a} eliminó a ${b}`,
    aliases: ['kill']
  },
  cafe: {
    api: 'sip',
    emoji: '☕',
    solo: true,
    text: (a) => `${a} se está tomando un café`,
    aliases: ['coffee']
  }
}

const ALL_ACTIONS = { ...ACTIONS, ...EXTRA_ACTIONS }

/** Encuentra la acción por el nombre o alias del comando usado. */
export const findAction = (command = '') => {
  const name = String(command).toLowerCase()
  if (ALL_ACTIONS[name]) return { key: name, ...ALL_ACTIONS[name] }
  for (const [key, def] of Object.entries(ALL_ACTIONS)) {
    if (def.aliases.includes(name)) return { key, ...def }
  }
  return null
}

/** Pide un GIF aleatorio a nekos.best y, si falla, a otakugifs. */
export const fetchActionGif = async (api) => {
  try {
    const response = await fetch(`https://nekos.best/api/v2/${api}?amount=1`, {
      signal: AbortSignal.timeout(12000),
      headers: { 'user-agent': API_UA, accept: 'application/json' }
    })
    if (response.ok) {
      const data = await response.json()
      const url = data?.results?.[0]?.url
      if (url) return url
    }
  } catch {
    /* se prueba el respaldo */
  }
  const response = await fetch(`https://api.otakugifs.xyz/gif?reaction=${encodeURIComponent(api)}&format=gif`, {
    signal: AbortSignal.timeout(12000),
    headers: { 'user-agent': 'Mozilla/5.0' }
  })
  if (!response.ok) throw new Error('No pude conseguir el GIF en este momento.')
  const data = await response.json()
  if (!data?.url) throw new Error('No pude conseguir el GIF en este momento.')
  return data.url
}

/**
 * Arma el pie de foto con tokens @número y la lista de menciones. El token
 * debe coincidir con el JID de `mentions` para que WhatsApp muestre el
 * nombre del usuario en lugar de un número suelto.
 */
export const buildActionMessage = (def, m, metadata) => {
  const targetRaw = def.target
    ? m.mentionedJid?.[0] || m.quoted?.sender || resolveTargetJid(m, m.text || '') || m.sender
    : null
  const author = mentionJid(m.sender, metadata)
  const other = targetRaw ? mentionJid(targetRaw, metadata) : ''
  const mentions = []
  for (const jid of [author, other]) {
    if (jid && !mentions.includes(jid)) mentions.push(jid)
  }
  const a = `@${author.split('@')[0]}`
  const b = other ? `@${other.split('@')[0]}` : ''
  const caption = def.solo
    ? `${def.emoji} ${def.text(a)}`
    : `${def.emoji} ${def.text(a, b)}`
  return { caption, mentions }
}

export const runAction = async (command, m, { text = '', conn, metadata } = {}) => {
  const def = findAction(command)
  if (!def) return m.reply('❌ Acción desconocida.')

  const { caption, mentions } = buildActionMessage(
    def,
    { ...m, text },
    metadata
  )

  let gifUrl
  try {
    gifUrl = await fetchActionGif(def.api)
  } catch (error) {
    return m.reply(`⚠️ ${error.message} Intenta de nuevo en unos segundos.`)
  }

  const gif = await getBuffer(gifUrl, {
    timeout: 30000,
    maxMb: 12,
    headers: { 'user-agent': API_UA, accept: 'image/gif,*/*' }
  })

  // WhatsApp reproduce GIF animado como video MP4 con gifPlayback.
  let video = null
  try {
    video = await gifToMp4(gif)
  } catch {
    video = null
  }

  if (video) {
    await conn.sendMessage(
      m.chat,
      { video, gifPlayback: true, mimetype: 'video/mp4', caption, mentions },
      { quoted: m.raw }
    )
  } else {
    await conn.sendMessage(m.chat, { image: gif, caption, mentions }, { quoted: m.raw })
  }
}

/** Genera el plugin de un comando de acción (para crear archivos). */
export const actionPlugin = (command) => {
  const def = findAction(command)
  if (!def) return null
  const title = def.key.charAt(0).toUpperCase() + def.key.slice(1)
  const desc = def.solo
    ? `${def.emoji} ${title} — GIF animado`
    : `${def.emoji} ${title} — GIF animado (menciona o responde a alguien)`
  return {
    name: def.key,
    alias: def.aliases,
    category: 'anime',
    desc,
    usage: def.target ? `${def.key} [@usuario]` : def.key,
    cooldown: 4,
    async run(m, ctx) {
      return runAction(def.key, m, ctx)
    }
  }
}
