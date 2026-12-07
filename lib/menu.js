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

export const buildMainMenu = ({
  categories = [],
  prefix = '#',
  userName = 'Usuario',
  mode = 'Privado',
  total = 0
}) => {
  const visible = categories.filter((category) => category.commands.length)
  const summary = counts(categories)

  const info = section('👤 PERFIL', [
    `◦ Nombre   ▸ ${truncate(userName, 24)}`,
    `◦ Modo     ▸ ${mode}`,
    `◦ Prefijo  ▸ *${prefix}*   (${config.prefix.join(' ')})`,
    `◦ Uptime   ▸ ${formatDuration(process.uptime())}`,
    `◦ Comandos ▸ ${total || summary.total} en ${summary.categories} categorías`
  ])

  const blocks = visible.map((category) => {
    const lines = category.commands
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((plugin) => commandLine(plugin, prefix))
    return section(`${category.emoji} ${category.name.toUpperCase()} · ${category.commands.length}`, lines)
  })

  const help = section('💡 GUÍA RÁPIDA', [
    `⤷ *${prefix}menu <categoría>*  ·  menú de una sola categoría`,
    `⤷ *${prefix}menu all*  ·  todos los comandos en bloque`,
    `⤷ *${prefix}owner*  ·  perfil y contacto del propietario`,
    `⤷ *${prefix}sa*  ·  sticker con sonido (video o imagen + audio)`,
    `⤷ *${prefix}vv*  ·  reenvía un mensaje de "ver una vez"`,
    `⤷ *${prefix}sorteo*  ·  sortea un miembro al azar del grupo`,
    `⤷ *${prefix}todos <mensaje>*  ·  invoca a todos los integrantes`,
    `⤷ *${prefix}clase*  ·  clase diaria de BOTCRAFT Academy`,
    `⤷ *${prefix}clase 3 video*  ·  video tutorial de una clase`,
    `⤷ *${prefix}setbanner*  ·  cambia el banner del menú (owner)`
  ])

  return [header(), info, ...blocks, help, footer()].filter(Boolean).join('\n\n')
}

export const buildCategoryMenu = ({ category, prefix = '#' }) => {
  const lines = category.commands
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((plugin) => {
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
      const lines = category.commands
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((plugin) => `⤷ *${prefix}${plugin.name}*  ·  ${truncate(plugin.desc, 54)}`)
      return section(`${category.emoji} ${category.name.toUpperCase()} · ${category.commands.length}`, lines)
    })
  return [header('Todos los comandos'), ...blocks, footer()].join('\n\n')
}

export const emptyMenu = () => `${header()}\n\nNo hay comandos cargados todavía.\n\n${footer()}`
