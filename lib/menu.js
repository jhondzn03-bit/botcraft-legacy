import config from '../config.js'
import { formatDuration, truncate } from './functions.js'

const TOP = '╭━━━━━━━━━━━━━━━━━━━━━━━━━━━╮'
const BOTTOM = '╰━━━━━━━━━━━━━━━━━━━━━━━━━━━╯'
const SOFT = '─'.repeat(27)

export const header = (subtitle = 'WhatsApp Multi-Device') => {
  return [
    TOP,
    `┃ ${config.headerEmoji} *${config.botName}*`,
    `┃ ⚡ v${config.version} • ${subtitle}`,
    BOTTOM
  ].join('\n')
}

const footer = () => `${config.headerEmoji} *${config.botName}* • ${config.menu.footer}`

const section = (title, lines = []) => {
  if (!lines.length) return ''
  return [
    `╭─〔 ${title} 〕${'─'.repeat(Math.max(3, 24 - title.length))}`,
    ...lines.map((line) => `│ ${line}`),
    `╰${SOFT}`
  ].join('\n')
}

const commandLine = (plugin, prefix) => `⤷ *${prefix}${plugin.name}*  ·  ${truncate(plugin.desc, 50)}`

const counts = (categories = []) => {
  const total = categories.reduce((sum, category) => sum + category.commands.length, 0)
  return { total, categories: categories.filter((category) => category.commands.length).length }
}

// ─────────────────────────────────────────────────────────────
// Identidad del directorio (estilo taller / academia)
// ─────────────────────────────────────────────────────────────
const workshopHeader = (subtitle) =>
  [
    '╔══════════════════════════════╗',
    `║ ${config.botEmoji} *${config.botName}* · v${config.version}`,
    `║ ${subtitle}`,
    '╚══════════════════════════════╝'
  ].join('\n')

const blockTitle = (text, size = 28) => `┏━〔 ${text} 〕${'━'.repeat(Math.max(2, size - text.length))}`

const blockFooter = (size = 28) => `┗${'━'.repeat(size)}`

const codeBlock = (lines) => ['```', ...lines, '```'].join('\n')

const shortUsage = (plugin) => {
  if (!plugin.usage || plugin.usage === plugin.name) return ''
  const usage = String(plugin.usage).replace(/\s+/g, ' ').trim()
  return usage ? ` ${truncate(usage, 34)}` : ''
}

/** Une líneas en blanco repetidas para que el mensaje quede compacto. */
export const normalizeMenu = (text) => String(text).replace(/\n{3,}/g, '\n\n').trim()

const sortCommands = (commands) =>
  commands.slice().sort((a, b) => a.name.localeCompare(b.name))

/** Conteo real: solo cuenta plugins visibles ya filtrados por categoría. */
export const categoryStats = (categories = []) => {
  const visible = categories.filter((category) => category.commands.length)
  return {
    categories: visible.length,
    commands: visible.reduce((sum, category) => sum + category.commands.length, 0)
  }
}

/**
 * Directorio de secciones: lo que se ve al usar `.menucat`.
 */
export const buildCatalog = ({
  categories = [],
  prefix = '.',
  userName = 'Usuario',
  mode = 'Privado'
} = {}) => {
  const visible = categories.filter((category) => category.commands.length)
  const stats = categoryStats(categories)
  const total = stats.commands

  const index = []
  visible.forEach((category) => {
    index.push(
      `┃ ${category.emoji} *${prefix}menucat ${category.id}*`,
      `┃    ${category.name} · *${category.commands.length}* comandos`,
      `┃    ${truncate(category.desc || '', 44)}`,
      '┃'
    )
  })
  if (index[index.length - 1] === '┃') index.pop()

  return [
    workshopHeader('📚 Directorio del taller'),
    '',
    `👋 Hola, *${truncate(userName, 24)}* (${mode})`,
    '🛠️ Aquí se aprende haciendo: cada sección trae sus comandos reales.',
    '',
    blockTitle(`🗂️ ÍNDICE DE SECCIONES · ${visible.length}`),
    index.join('\n'),
    blockFooter(),
    '',
    `🧰 *${total}* comandos en *${visible.length}* secciones`,
    `🎓 Academia: *#clase* · ${formatDuration(process.uptime())} en línea`,
    '',
    '▸ Escribe la sección que quieras abrir, por ejemplo:',
    `  *#menucat herramientas*`,
    '',
    '▸ Toca *Menú completo* para ver todo de una vez.',
    '',
    footer()
  ].join('\n')
}

/**
 * Página de una sección: comandos en bloque monoespaciado.
 */
export const buildCategoryPage = ({ category, prefix = '.', total = 0, index = 0 } = {}) => {
  const commands = sortCommands(category.commands || [])
  const rows = commands.map(
    (plugin) => `#${plugin.name}${shortUsage(plugin)}  ·  ${truncate(plugin.desc, 44)}`
  )

  const owner = commands.some((plugin) => plugin.owner)

  return [
    blockTitle(`${category.emoji} ${category.name.toUpperCase()} · ${commands.length}`, 26),
    `┃ ${truncate(category.desc || '', 50)}`,
    `┃ Sección *${category.id}*${index ? ` · ${index}/${total}` : ''} · abre con *${prefix}menucat ${category.id}*`,
    blockFooter(26),
    '',
    codeBlock(rows),
    '',
    owner ? '🔐 Sección con permisos de propietario.' : '💡 Ejemplo: responde a un mensaje cuando el comando lo pida.',
    '',
    `▸ Volver: *${prefix}menucat*  ·  Cambiar de sección: *${prefix}menucat <sección>*`,
    '',
    footer()
  ].join('\n')
}

/**
 * Menú del propietario: encabezado propio y solo comandos reales de owner.
 */
export const buildOwnerPage = ({ category, prefix = '.', isOwner = false } = {}) => {
  const commands = sortCommands(category.commands || [])
  const globalCommands = commands.filter((plugin) => !plugin.owner)
  const ownCommands = commands.filter((plugin) => plugin.owner)

  const rows = commands.map(
    (plugin) => `#${plugin.name}${shortUsage(plugin)}  ·  ${truncate(plugin.desc, 44)}`
  )

  return [
    '𝗠𝗘𝗡𝗨 𝗢𝗪𝗡𝗘𝗥',
    '',
    '🍃 Bienvenido al menú owner.',
    'ⓘ Funciones exclusivas para el propietario del bot.',
    '',
    `⚙️ Versión ${config.version}`,
    '🔌 Estado: 🟢 Abierto',
    `🧩 ${commands.length} comandos`,
    `🔐 Acceso: ${isOwner ? 'owner ✅' : 'owner ❌'}`,
    '',
    blockTitle('👑 COMANDOS DE PROPIETARIO', 26),
    codeBlock(rows),
    blockFooter(26),
    '',
    globalCommands.length
      ? `ℹ️ También disponibles para usuarios: *${globalCommands.map((plugin) => `#${plugin.name}`).join(', ')}*`
      : '',
    ownCommands.length
      ? '🔒 Los comandos marcados como owner no responden a usuarios normales.'
      : '',
    '',
    `▸ Volver al directorio: *${prefix}menucat*`,
    '',
    footer()
  ]
    .filter((line) => line !== null && line !== undefined && line !== false)
    .join('\n')
}

/**
 * Alias de secciones: nombres que la gente escribe y su categoría real.
 */
export const CATEGORY_ALIASES = {
  main: 'main',
  info: 'main',
  inicio: 'main',
  principal: 'main',
  home: 'main',
  owner: 'owner',
  propietario: 'owner',
  admin: 'admin',
  administracion: 'admin',
  'administración': 'admin',
  group: 'group',
  gc: 'group',
  grupo: 'group',
  grupos: 'group',
  descargas: 'descargas',
  download: 'descargas',
  downloads: 'descargas',
  herramientas: 'herramientas',
  tools: 'herramientas',
  utilidades: 'herramientas',
  juegos: 'juegos',
  game: 'juegos',
  games: 'juegos',
  fun: 'fun',
  diversion: 'fun',
  'diversión': 'fun',
  stickers: 'stickers',
  sticker: 'stickers',
  anime: 'anime',
  gifs: 'anime',
  sistema: 'sistema',
  system: 'sistema'
}

/**
 * Encuentra una categoría por id, nombre o alias, sin inventar secciones.
 */
export const findCategory = (categories = [], input = '') => {
  const value = String(input || '').trim().toLowerCase()
  if (!value) return null
  const alias = CATEGORY_ALIASES[value] || value
  return (
    categories.find((category) => category.id === alias) ||
    categories.find((category) => category.name.toLowerCase() === alias) ||
    categories.find((category) => category.id === value) ||
    null
  )
}

const CHUNK = 3500

/**
 * Parte un menú largo en mensajes de WhatsApp manejables.
 */
export const splitMessage = (text, chunk = CHUNK) => {
  if (text.length <= chunk) return [text]
  const lines = text.split('\n')
  const parts = []
  let current = ''

  for (const line of lines) {
    if ((current + line).length + 1 > chunk) {
      if (current.trim()) parts.push(current.trimEnd())
      current = ''
    }
    current += `${line}\n`
  }
  if (current.trim()) parts.push(current.trimEnd())

  return parts.map((part, index) =>
    index ? `_(continúa ${index + 1}/${parts.length})_\n\n${part}` : part
  )
}

// ─────────────────────────────────────────────────────────────
// Menús anteriores (se mantienen por compatibilidad)
// ─────────────────────────────────────────────────────────────
const MENU_RULE = '·'.repeat(53)

const menuDate = () =>
  new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })

const usageSuffix = (plugin) => {
  if (!plugin.usage || plugin.usage === plugin.name) return ''
  const rest = String(plugin.usage)
    .trim()
    .split(/\s+/)
    .slice(1)
    .join(' ')
    .replace(/\|/g, ' · ')
  return rest ? ` ${truncate(rest, 28)}` : ''
}

export const buildMainMenu = ({
  categories = [],
  prefix = '#',
  userName = 'Usuario',
  mode = 'Privado',
  total = 0
}) => {
  const visible = categories.filter((category) => category.commands.length)
  const summary = counts(categories)

  const lines = [
    MENU_RULE,
    '',
    `🌿💫 Hola *${truncate(userName, 24)}*`,
    `${config.botEmoji} Gracias por usar *${config.botName}*.`,
    '🍃 Que hoy encuentres enfoque, calma',
    '   y buenas vibras para avanzar.',
    '',
    MENU_RULE,
    `⚙️ Modo: ${mode}`,
    `📅 Fecha: ${menuDate()}`,
    `📊 Comandos disponibles: ${total || summary.total}`,
    `👤 Creador: ${config.author}`,
    '',
    MENU_RULE,
    '🍃 Lista de comandos:',
    MENU_RULE,
    ''
  ]

  visible.forEach((category) => {
    lines.push(`╭········「 ${category.name.toUpperCase()} ${category.emoji} 」········`)
    sortCommands(category.commands).forEach((plugin) => {
      lines.push(`┃ ${config.botEmoji} ${prefix}${plugin.name}${usageSuffix(plugin)}`)
    })
    lines.push('╰········⬣')
    lines.push('')
  })

  lines.push(
    `🤍 Academia: *${prefix}clase* · *${prefix}menucat* · *${prefix}botcraftia*`,
    '',
    footer()
  )

  return normalizeMenu(lines.join('\n'))
}

export const buildCategoryMenu = ({ category, prefix = '#' }) => {
  const lines = sortCommands(category.commands || []).map((plugin) => {
    const usage = plugin.usage !== plugin.name ? ` _(${prefix}${plugin.usage})_` : ''
    return `⤷ *${prefix}${plugin.name}*${usage}\n   ${truncate(plugin.desc, 84)}`
  })

  return [
    header(),
    section(
      `${category.emoji} ${category.name.toUpperCase()} · ${category.commands.length}`,
      lines.length ? lines : ['Sin comandos disponibles']
    ),
    `ℹ️ ${truncate(category.desc || '', 70)}`,
    footer()
  ]
    .filter(Boolean)
    .join('\n\n')
}

export const buildAllCategoryMenus = ({ categories = [], prefix = '#' }) => {
  const blocks = categories
    .filter((category) => category.commands.length)
    .map((category) => {
      const lines = sortCommands(category.commands).map(
        (plugin) => `⤷ *${prefix}${plugin.name}*  ·  ${truncate(plugin.desc, 54)}`
      )
      return section(`${category.emoji} ${category.name.toUpperCase()} · ${category.commands.length}`, lines)
    })
  return [header('Todos los comandos'), ...blocks, footer()].join('\n\n')
}

export const emptyMenu = () => `${header()}\n\nNo hay comandos cargados todavía.\n\n${footer()}`


