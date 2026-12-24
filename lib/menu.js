import config from '../config.js'
import { formatDuration, truncate } from './functions.js'

const TOP = '╭━━━━━━━━━━━━━━━━━━━━━━━━━━━╮'
const BOTTOM = '╰━━━━━━━━━━━━━━━━━━━━━━━━━━━╯'
const SOFT = '─'.repeat(27)

export const header = (subtitle = '🐦‍⬛ Cuervo Géminis · WhatsApp Multi-Device') => {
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
    '╭━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╮',
    `┃ 🐦‍⬛ 𝐅𝐎𝐍𝐃𝐎 𝐃𝐄 𝐁𝐈𝐊𝐈𝐍𝐈 • 🌑 ${config.botName}`,
    `┃ ${subtitle}`,
    '╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯'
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
      `┃ ${category.emoji} *${prefix}menucat ${category.id}*  •  ${category.name}`,
      `┃    ${truncate(category.desc || '', 46)}`,
      `┃    › *${category.commands.length}* comandos`,
      '┃'
    )
  })
  if (index[index.length - 1] === '┃') index.pop()

  return [
    workshopHeader('🐦‍⬛ Directorio de Cuervo Géminis'),
    '',
    `👋 ¡Hola, *${truncate(userName, 24)}*! • ${mode}`,
    '🌑 Aquí se aprende haciendo: elige una sección y explora sus comandos.',
    '',
    blockTitle(`🗂️ 𝐈𝐍𝐃𝐈𝐂𝐄 𝐃𝐄 𝐒𝐄𝐂𝐂𝐈𝐎𝐍𝐄𝐒 • ${visible.length}`),
    index.join('\n'),
    blockFooter(),
    '',
    `• 🧰 *${total}* comandos • 📚 *${visible.length}* secciones`,
    `• 🐦‍⬛ Academia de Cuervo Géminis: *#clase* • ⏱️ ${formatDuration(process.uptime())} en línea`,
    '',
    '▸ Toca una sección o escríbela, por ejemplo:',
    `  *#menucat herramientas*`,
    '',
    '▸ Toca *Menú completo* para ver todos los comandos.',
    '',
    footer()
  ].join('\n')
}

/** Letras a-z en negrita sans-serif (𝐞𝐱𝐩𝐥𝐨𝐫𝐚) para los subtítulos. */
const fancyLower = (text = '') =>
  String(text)
    .toLowerCase()
    .replace(/[a-z]/g, (ch) => String.fromCodePoint(0x1d5ee + ch.charCodeAt(0) - 97))

const accessOf = (category = {}) => {
  const commands = category.commands || []
  if (category.id === 'owner' || commands.some((plugin) => plugin.owner)) return 'owner'
  if (commands.some((plugin) => plugin.admin || plugin.botAdmin || plugin.mod)) return 'admin'
  return 'todos'
}

/**
 * Página de una sección: encabezado, estado y lista de comandos con 🐦‍⬛ ➺ .cmd
 * al estilo del menú de BETZA BOT, con la identidad de Cuervo Géminis.
 */
export const buildCategoryPage = ({ category, prefix = '.', total = 0, index = 0 } = {}) => {
  const commands = sortCommands(category.commands || [])

  const rows = commands.map((plugin) => {
    const usage = String(plugin.usage || plugin.name).replace(/\s+/g, ' ').trim()
    const extra =
      usage && usage !== plugin.name && usage.startsWith(plugin.name)
        ? usage.slice(plugin.name.length)
        : ''
    return `${category.emoji || '🐦‍⬛'} ➺ ${prefix}${plugin.name}${extra}`
  })

  return [
    `𝗠𝗘𝗡𝗨 ${category.name.toUpperCase()}`,
    '',
    `🐦‍⬛ *Bienvenido* al menú *${category.id}*`,
    `ⓘ ${truncate(category.desc || '', 70)}`,
    '',
    `✿ ┇  ${fancyLower('explora el archivo')}`,
    `  ${fancyLower('elige un comando')}  ୭ৎ`,
    '',
    `version.  ─ ﹒ ${config.version}   ：`,
    `❍  ． ${category.name.toLowerCase()}   •`,
    '𝐬𝐭𝐚𝐭𝐮𝐬 ﹒🟢 𝐨𝐩𝐞𝐧',
    '',
    `⌗ ${category.name.toUpperCase()} 𓈒`,
    `◦ *${commands.length}* 𝐜𝐨𝐦𝐚𝐧𝐝𝐨𝐬`,
    `◦ 𝐚𝐜𝐜𝐞𝐬𝐬 ﹕ *${accessOf(category)}*`,
    '',
    `  ✿˖ ◟ *${category.name}* Commands ◝`,
    '',
    ...(rows.length ? rows : ['🌑 Sin comandos disponibles por ahora. ¡Vuelve pronto! 🐦‍⬛']),
    '',
    'ㅤㅤ𝐏𝐥𝐞𝐚𝐬𝐞 𝐮𝐬𝐞 𝐢𝐭 𝐫𝐞𝐬𝐩𝐨𝐧𝐬𝐢𝐛𝐥𝐲 𓈒',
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
    (plugin) => `#${plugin.name}${shortUsage(plugin)}  •  ${truncate(plugin.desc, 44)}`
  )

  return [
    '𝗠𝗘𝗡𝗨 𝗢𝗪𝗡𝗘𝗥',
    '🐦‍⬛ 𝐅𝐎𝐍𝐃𝐎 𝐃𝐄 𝐁𝐈𝐊𝐈𝐍𝐈 🌑',
    '',
    '✨ 𝐁𝐲𝐉𝐡𝐨𝐧! 𝟏𝟐𝟏',
    '🐦‍⬛ Bienvenido al menú owner de Cuervo Géminis.',
    'ⓘ Funciones exclusivas para el propietario del bot.',
    '',
    `⚙️ Versión ${config.version}`,
    '🔌 Estado: 🟢 Abierto',
    `🧩 ${commands.length} comandos`,
    `🔐 Acceso: ${isOwner ? 'owner ✅' : 'owner ❌'}`,
    '',
    blockTitle('👑 𝐂𝐎𝐌𝐀𝐍𝐃𝐎𝐒 𝐃𝐄 𝐏𝐑𝐎𝐏𝐈𝐄𝐓𝐀𝐑𝐈𝐎', 26),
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
  economia: 'economia',
  economy: 'economia',
  extras: 'extras',
  externos: 'extras',
  cmdextras: 'extras',
  'economía': 'economia',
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


/** Letras A-Z en negrita matemática (𝗠𝗘𝗡𝗨𝗦) para los títulos. */
const fancyUpper = (text = '') =>
  String(text)
    .toUpperCase()
    .replace(/[A-Z]/g, (ch) => String.fromCodePoint(0x1d5d4 + ch.charCodeAt(0) - 65))

const sectionTitle = (text) => `╭꒰◌⃘࣭ٜ࣪࣪࣪۬   *${fancyUpper(text)}*   ☪︎︎︎︎̸꒱`

const bulletRow = (emoji, text) => `◦  𑁍⃪࣭۪ٜ݊݊݊݊݊໑ٜ࣪ ${emoji || '🐦‍⬛'} ${text}`

export const buildMainMenu = ({
  categories = [],
  prefix = '#',
  userName = 'Usuario',
  mention = '',
  mode = 'Privado',
  total = 0,
  sectionEmojis = []
}) => {
  const visible = categories.filter((category) => category.commands.length)
  const summary = counts(categories)
  const owner = config.owners[0] || {}
  const ownerName = '𝐁𝐲𝐉𝐡𝐨𝐧! 𝟏𝟐𝟏'
  const ownerNumber = owner.number ? `+${String(owner.number).replace(/\D/g, '')}` : 'No configurado'
  const cliente = mention ? `@${String(mention).replace(/\D/g, '')}` : `@${truncate(userName, 24)}`

  // Diseño tomado del menú de BETZA BOT, con la identidad de este bot.
  const lines = [
    '╭━━━━〔 🐦‍⬛ 𝐅𝐎𝐍𝐃𝐎 𝐃𝐄 𝐁𝐈𝐊𝐈𝐍𝐈 🌑 〕━━━━╮',
    `┃ 🌑 𝐁𝐨𝐭 › *${config.botName}* • v${config.version}`,
    `┃ 👑 𝐎𝐰𝐧𝐞𝐫 › ${ownerName}`,
    `┃ 📞 𝐂𝐨𝐧𝐭𝐚𝐜𝐭𝐨 › ${ownerNumber}`,
    `┃ 🙋 𝐂𝐥𝐢𝐞𝐧𝐭𝐞 › ${cliente}`,
    '╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━┯ 🐦‍⬛',
    ''
  ]

  visible.forEach((category, index) => {
    const emoji = sectionEmojis.length ? sectionEmojis[index % sectionEmojis.length] : category.emoji
    lines.push(
      sectionTitle(category.name),
      ...sortCommands(category.commands).map(
        (plugin) => bulletRow(emoji, `${prefix}${plugin.name}`)
      ),
      ''
    )
  })

  lines.push(
    `• 🧰 *${total || summary.total}* comandos • ${mode} • 🗓️ ${menuDate()}`,
    `• 🐦‍⬛ Cuervo Géminis • 🌑 *${config.botName}* • 𝐁𝐲𝐉𝐡𝐨𝐧! 𝟏𝟐𝟏`
  )

  return normalizeMenu(lines.join('\n'))
}

export const buildCategoryMenu = ({ category, prefix = '#' }) => {
  const commands = sortCommands(category.commands || [])
  const rows = commands.map((plugin) => {
    const usage = plugin.usage !== plugin.name ? ` _(${prefix}${plugin.usage})_` : ''
    return [
      `🐦‍⬛ *${prefix}${plugin.name}*${usage}`,
      `   • ${truncate(plugin.desc, 84)}`
    ].join('\n')
  })

  return [
    '╭━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╮',
    `┃ 🌑 ${config.botName} • v${config.version}`,
    `┃ ${category.emoji} ${category.name.toUpperCase()} • ${category.id}`,
    '╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯',
    '',
    `🐦‍⬛ ${truncate(category.desc || '', 70)}`,
    `• 📚 ${commands.length} comandos • 🗂️ Sección *${category.id}*`,
    '',
    commands.length
      ? rows.join('\n\n')
      : '🌑 Sin comandos disponibles por ahora. ¡Vuelve pronto! 🐦‍⬛',
    '',
    `✨ ¡Elige uno y pruébalo! • Ejemplo: *${prefix}${commands[0]?.name || 'menu'}*`,
    '',
    `▸ Volver: *${prefix}menucat*  •  Cambiar de sección: *${prefix}menucat <sección>*`,
    '',
    footer()
  ]
    .filter(Boolean)
    .join('\n')
}

export const buildAllCategoryMenus = ({ categories = [], prefix = '#' }) => {
  const blocks = categories
    .filter((category) => category.commands.length)
    .map((category) => {
      const lines = sortCommands(category.commands).map(
        (plugin) => `🐦‍⬛ • *${prefix}${plugin.name}*  —  ${truncate(plugin.desc, 54)}`
      )
      return section(`${category.emoji} ${category.name.toUpperCase()} · ${category.commands.length}`, lines)
    })
  return [header('Todos los comandos'), ...blocks, footer()].join('\n\n')
}

export const emptyMenu = () => `${header()}\n\nNo hay comandos cargados todavía.\n\n${footer()}`

// ─────────────────────────────────────────────────────────────
// Menú estilo SENKU (portado de SENKU-BOT)
// ─────────────────────────────────────────────────────────────

const SENKU_BORDERS = [
  '🌌🔭🧪🔬👨‍🔬👩‍🔬',
  '🌌⚛️🧪⚗️🔬🔭',
  '⚛️⚗️🧪🔬🌌⚛️',
  '👨‍🔬🔭⚛️🔬⚗️👩‍🔬',
  '🧪⚗️🔬👨‍🔬👩‍🔬⚛️🔭'
]

export const randomSenkuBorder = () =>
  SENKU_BORDERS[Math.floor(Math.random() * SENKU_BORDERS.length)]

// Etiqueta de SENKU → sección real del bot.
export const SENKU_TAG_MAP = {
  descargas: 'descargas',
  grupo: 'group',
  owner: 'owner',
  busqueda: 'busqueda',
  multimedia: 'multimedia',
  ngl: 'ngl',
  serbot: 'subbots',
  sticker: 'stickers',
  tools: 'herramientas',
  info: 'main',
  otros: 'extras'
}

const SENKU_EXTRA_CATEGORIES = {
  busqueda: { id: 'busqueda', name: 'Búsqueda', emoji: '🔎', desc: 'Búsquedas de SENKU: Google, letras, YouTube y más' },
  multimedia: { id: 'multimedia', name: 'Multimedia', emoji: '🎵', desc: 'Reproduce música y audio de SENKU' },
  ngl: { id: 'ngl', name: 'NGL', emoji: '🤫', desc: 'Mensajes anónimos y respuestas NGL' }
}

/**
 * Agrega los comandos de SENKU a las categorías del bot, como hace el menú de
 * SENKU con las etiquetas (tags) de cada plugin.
 */
export const mergeSenkuCategories = (categories = [], senkuCommands = []) => {
  const merged = categories.map((category) => ({
    ...category,
    commands: [...(category.commands || [])]
  }))
  const ensure = (id) => {
    let category = merged.find((item) => item.id === id)
    if (!category) {
      category = SENKU_EXTRA_CATEGORIES[id] || {
        id,
        name: id,
        emoji: '🧪',
        desc: 'Comandos de SENKU'
      }
      merged.push({ ...category, commands: [] })
      category = merged[merged.length - 1]
    }
    return category
  }
  for (const command of senkuCommands || []) {
    const name = String(command?.name || '').toLowerCase().trim()
    if (!name) continue
    const tags = Array.isArray(command.tags) && command.tags.length ? command.tags : ['otros']
    for (const tag of tags) {
      const id = SENKU_TAG_MAP[String(tag).toLowerCase()] || 'extras'
      const category = ensure(id)
      if (!category.commands.some((item) => item.name === name)) {
        category.commands.push({
          name,
          aliases: command.aliases || [],
          desc: command.desc || name,
          usage: command.usage || name,
          category: id,
          senku: true
        })
      }
    }
  }
  return merged
}

const senkuTitle = (botName) => `*${botName}* 🌑`

/** Encabezado del menú principal estilo SENKU. */
export const buildSenkuHeader = ({
  botName = config.botName,
  role = '🤖 𝔅𝔬𝔱 𝔓𝔯𝔦𝔫𝔠𝔦𝔭𝔞𝔩',
  uptime = formatDuration(process.uptime()),
  time = '',
  date = '',
  channelName = 'CUERVO GÉMINIS BOT',
  channelUrl = config.menu.channelUrl,
  border = randomSenkuBorder()
} = {}) => [
  border,
  `*${String(botName).toUpperCase()}*`,
  border,
  '',
  `✨ *Bot:* ${botName}`,
  `🔧 *Rol:* ${role}`,
  `⏱️ *Uptime:* ${uptime}`,
  `🕒 *Hora:* ${time}`,
  `📅 *Fecha:* ${date}`,
  '',
  `📢 *Canal:* ${channelName}`,
  `🔗 ${channelUrl}`,
  border
].join('\n')

/** Filas del selector de categorías (single_select) estilo SENKU. */
export const senkuCategoryRows = (categories = [], prefix = '.') =>
  categories
    .filter((category) => category.commands?.length)
    .map((category) => ({
      title: `${category.emoji || '🧪'} ${category.name}`,
      description: `${category.commands.length} comandos de ${category.name}`,
      id: `${prefix}menu ${category.id}`
    }))

/** Página de una categoría estilo SENKU: lista los comandos con su prefijo. */
export const buildSenkuCategoryPage = ({
  category,
  prefix = '.',
  botName = config.botName,
  border = randomSenkuBorder()
} = {}) => {
  const commands = sortCommands(category.commands || [])
  const lines = commands.map((plugin) => {
    const usage = String(plugin.usage || plugin.name).replace(/\s+/g, ' ').trim()
    const extra = usage.startsWith(plugin.name) ? usage.slice(plugin.name.length) : ''
    const desc = plugin.senku && plugin.desc && plugin.desc !== plugin.name ? `  ·  ${truncate(plugin.desc, 46)}` : ''
    return ` *${prefix}${plugin.name}${extra}*${desc}`
  })
  return [
    senkuTitle(botName),
    '',
    `🧪 *Categoría:* ${category.name}`,
    `❄️ *Comandos disponibles:*`,
    '',
    lines.length ? lines.join('\n') : 'No hay comandos en esta categoría.',
    '',
    `▸ Menú principal: *${prefix}menu*`,
    '\n' + border
  ].join('\n')
}


