/**
 * Números virtuales de smspinverify.com:
 * - lista los números publicados que todavía no tienen SMS pedidos ("libres"),
 * - guarda los tableros enviados para atender las reacciones de los usuarios.
 */

export const LIST_URL = 'https://www.smspinverify.com/free-number'
export const SOURCE = 'https://www.smspinverify.com/free-number?number='
export const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

export const SITES = [
  ['sms24.me', 'https://sms24.me/en'],
  ['receive-smss.com', 'https://receive-smss.com'],
  ['smsreceivefree.com', 'https://smsreceivefree.com'],
  ['quackr.io', 'https://quackr.io'],
  ['temp-number.com', 'https://temp-number.com']
]

export const EMOJIS = [
  '🧽', '🔥', '⚡', '💎', '🌟', '🎯', '🚀', '🍀', '🎲', '👑',
  '🦋', '🍕', '🎸', '🌙', '☄️', '🛸', '🧩', '🎁', '🌈', '🐬',
  '🦖', '🍩', '🎈', '🧸', '🍉', '🎧', '🌻', '🔮', '🪐', '🦊'
]

const FREE_TTL_MS = 2 * 60 * 1000
const BOARD_TTL_MS = 60 * 60 * 1000
const USED_TTL_MS = 45 * 60 * 1000
const MAX_CHECKS = 200

const decode = (value) =>
  String(value || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()

const MSG_CARD = /<div class="fn-msg-card"><div class="fn-msg-body">([\s\S]*?)<\/div><div class="fn-msg-from">([\s\S]*?)<\/div><div class="fn-msg-time">([\s\S]*?)<\/div><\/div>/g

/** Devuelve los SMS recientes publicados para un número. */
export const fetchMessages = async (number) => {
  const digits = String(number || '').replace(/\D/g, '')
  const response = await fetch(`${SOURCE}${digits}`, {
    headers: { 'user-agent': UA, accept: 'text/html' },
    signal: AbortSignal.timeout(15000)
  })
  if (!response.ok) throw new Error(`El sitio respondió ${response.status}`)
  const html = await response.text()
  const title = decode((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '')
  const messages = []
  let match
  MSG_CARD.lastIndex = 0
  while ((match = MSG_CARD.exec(html))) {
    messages.push({
      body: decode(match[1]),
      from: decode(match[2]).replace(/^From:\s*/i, ''),
      time: decode(match[3])
    })
  }
  return { title, messages }
}

/** Saca los códigos probables (4 a 8 dígitos) de un SMS. */
export const extractCodes = (text) => {
  const found = String(text || '').match(/\b(?:[A-Za-z]-)?\d{4,8}\b/g) || []
  return [...new Set(found.map((code) => code.replace(/[A-Za-z]-/, '')))].slice(0, 3)
}

/** Lee del HTML de la lista los números publicados con su bandera y formato. */
export const extractNumbers = (html) => {
  const pattern =
    /<a href="https:\/\/www\.smspinverify\.com\/free-number\?number=(\d+)" class="fn-num-item"><span class="nflag">([^<]*)<\/span>\s*([^<]*?)<\/a>/g
  const numbers = []
  const seen = new Set()
  let match
  while ((match = pattern.exec(String(html || '')))) {
    const digits = match[1]
    if (seen.has(digits)) continue
    seen.add(digits)
    numbers.push({ digits, flag: decode(match[2]), pretty: decode(match[3]) || `+${digits}` })
  }
  return numbers
}

/** Cuenta los SMS que ya tiene publicados un número en su página. */
export const countMessages = (html) => {
  const pattern = /<div class="fn-msg-card"><div class="fn-msg-body">/g
  return (String(html || '').match(pattern) || []).length
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const shuffle = (list) => {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Descarga la lista de números publicados. */
export const fetchNumberList = async () => {
  const response = await fetch(LIST_URL, {
    headers: { 'user-agent': UA, accept: 'text/html' },
    signal: AbortSignal.timeout(15000)
  })
  if (!response.ok) throw new Error(`El sitio respondió ${response.status}`)
  return extractNumbers(await response.text())
}

const isUsed = (digits) => {
  const until = usedAt.get(digits)
  if (!until) return false
  if (until > Date.now()) return true
  usedAt.delete(digits)
  return false
}

/** Marca un número como entregado a un usuario. */
export const markUsed = (digits) => usedAt.set(String(digits), Date.now() + USED_TTL_MS)

/** ¿Todavía tiene 0 SMS el número? */
const isFree = async (digits) => {
  try {
    const response = await fetch(`${SOURCE}${digits}`, {
      headers: { 'user-agent': UA, accept: 'text/html' },
      signal: AbortSignal.timeout(12000)
    })
    if (!response.ok) return false
    return countMessages(await response.text()) === 0
  } catch {
    return false
  }
}

/**
 * Busca números publicados que no tienen SMS pedidos y que no se hayan
 * entregado hace poco. Revisa en paralelo y se detiene al juntar "limit".
 */
export const getFreeNumbers = async ({ limit = 8, force = false } = {}) => {
  const now = Date.now()
  if (!force && freeCache.numbers.length >= limit && freeCache.at + FREE_TTL_MS > now) {
    return freeCache.numbers.filter((item) => !isUsed(item.digits)).slice(0, limit)
  }

  const all = shuffle(await fetchNumberList())
  const checked = all.slice(0, MAX_CHECKS)
  const result = []
  let index = 0
  const worker = async () => {
    while (index < checked.length && result.length < limit) {
      const item = checked[index]
      index += 1
      if (isUsed(item.digits)) continue
      if (await isFree(item.digits)) {
        if (result.length < limit && !result.some((entry) => entry.digits === item.digits)) {
          result.push(item)
        }
      }
    }
  }
  await Promise.all(Array.from({ length: 8 }, () => worker()))
  result.sort((a, b) => a.digits.localeCompare(b.digits))
  if (result.length) freeCache = { at: Date.now(), numbers: result }
  return result.filter((item) => !isUsed(item.digits)).slice(0, limit)
}

/** Asigna un emoji distinto a cada número (respeta el que ya tenga). */
export const assignEmojis = (numbers, emojis = EMOJIS) => {
  const pool = shuffle(emojis)
  const used = new Set((numbers || []).map((item) => item.emoji).filter(Boolean))
  let next = 0
  return (numbers || []).map((item) => {
    if (item.emoji) return { ...item }
    while (next < pool.length && used.has(pool[next])) next += 1
    const emoji = pool[next % pool.length]
    used.add(emoji)
    next += 1
    return { ...item, emoji }
  })
}

/** Asigna un emoji distinto a cada número y guarda el tablero en memoria. */
export const createBoard = (key, numbers, emojis = EMOJIS) => {
  purgeBoards()
  const items = assignEmojis(numbers, emojis)
  const id = key?.id || `board-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const board = { key: key || { id }, items, at: Date.now() }
  boards.set(id, board)
  return board
}

const purgeBoards = () => {
  const now = Date.now()
  for (const [id, board] of boards) {
    if (board.at + BOARD_TTL_MS < now) boards.delete(id)
  }
}

export const getBoard = (id) => {
  purgeBoards()
  return boards.get(id) || null
}

/**
 * Atiende una reacción a un tablero de números libres:
 * el usuario reacciona con el emoji de un número y recibe ese número.
 * Devuelve true si la reacción era de un tablero (aunque el número ya esté usado).
 */
export const handleVirtualReaction = async (conn, m) => {
  try {
    if (!m || m.fromMe) return false
    const reaction = m.message?.reactionMessage || m.raw?.message?.reactionMessage
    const emoji = String(reaction?.text || '').trim()
    if (!emoji) return false
    const targetId = reaction?.key?.id
    if (!targetId) return false
    const board = getBoard(targetId)
    if (!board) return false
    const item = board.items.find((entry) => entry.emoji === emoji)
    if (!item) return false

    const chat = m.chat
    const mention = m.sender ? [m.sender] : []

    if (isUsed(item.digits)) {
      await conn
        .sendMessage(chat, {
          text: `⚠️ Ese número (*${item.flag} ${item.pretty}*) ya fue tomado por alguien más.\n💡 Escribe *.numerovirtual* para ver números libres nuevos.`,
          mentions: mention
        })
        .catch(() => {})
      return true
    }

    markUsed(item.digits)
    await conn
      .sendMessage(chat, {
        text: [
          '╭─ ୨୧ 𝐍ú𝐦𝐞𝐫𝐨 𝐥𝐢𝐛𝐫𝐞 ‹𝟹  ─ ─ ╮',
          `│˚.${item.emoji} ${item.flag} *${item.pretty}*`,
          `│˚.📞 Número: *${item.digits}*`,
          `│˚.🔗 ${SOURCE}${item.digits}`,
          '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯',
          '',
          '✅ Este número no tenía SMS pedidos.',
          '📩 Pide tu SMS/código con ese número en la app que quieras.',
          `🔑 Luego escribe *.numerovirtual ${item.digits}* para leer el código.`,
          '',
          '⚠️ Los SMS son públicos: no lo uses para cuentas importantes.'
        ].join('\n'),
        mentions: mention
      })
      .catch(() => {})

    // Marca el tablero como usado.
    await conn
      .sendMessage(chat, { react: { text: '✅', key: board.key } })
      .catch(() => {})
    return true
  } catch {
    return false
  }
}

export const boards = new Map()
export const usedAt = new Map()
let freeCache = { at: 0, numbers: [] }

/** Solo para pruebas: limpia el estado en memoria. */
export const resetState = () => {
  boards.clear()
  usedAt.clear()
  freeCache = { at: 0, numbers: [] }
}

export { sleep }
