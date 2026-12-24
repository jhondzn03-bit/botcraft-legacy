import fs from 'fs-extra'
import path from 'path'
import { pathToFileURL } from 'url'
import { commands as registeredCommands } from '../../lib/plugins.js'
import config from '../../config.js'

const SELF_FILE = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'senku.js')
const PLUGINS_ROOT = path.resolve(path.dirname(SELF_FILE), '..')
const MODULES_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../vendor/senku-bot/plugins')

// --- Globals expected by SENKU plugins ---
global.botname = config.botName || 'SENKU-BOT'
global.botNumber = config.botNumber || ''
global.owner = (config.owners || []).map((o) => String(o.number || o).replace(/\D/g, ''))
global.prefix = new RegExp('^[#!./-]')
global.conn = global.conn || null
global.conns = global.conns || []
global.api = global.api || 'free_key'
global.apiadonix = global.apiadonix || 'https://apiadonix.kozow.com'
global.mayapi = global.mayapi || 'https://mayapi.ooguy.com'
global.db = global.db || { data: { users: {}, chats: {}, settings: {} }, chain: null, READ: null }
if (!global.db.data) global.db.data = { users: {}, chats: {}, settings: {} }

const commandMap = new Map() // lowercase command -> handler function
const commandMeta = new Map() // lowercase command -> { name, desc, category }
const entries = [] // { handler, patterns: string[], name }
const moduleErrors = []

const walk = async (dir) => {
  const result = []
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => [])
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) result.push(...(await walk(full)))
    else if (entry.isFile() && entry.name.endsWith('.js')) result.push(full)
  }
  return result
}

const normalizePatterns = (handler, file) => {
  const base = path.basename(file, '.js')
  let raw = handler?.command
  const patterns = []
  if (Array.isArray(raw)) {
    for (const p of raw) patterns.push(String(p).toLowerCase().trim())
  } else if (raw instanceof RegExp) {
    const src = raw.source.replace(/^\^/, '').replace(/\$$/, '')
    const parts = src.replace(/[()]/g, '').split('|').map((s) => s.trim()).filter(Boolean)
    if (parts.length) patterns.push(...parts.map((s) => s.toLowerCase()))
    else patterns.push(base.toLowerCase())
  } else if (typeof raw === 'string' && raw.trim()) {
    patterns.push(raw.toLowerCase().trim())
  } else {
    patterns.push(base.toLowerCase())
  }
  return [...new Set(patterns.filter(Boolean))]
}

const files = (await walk(MODULES_DIR)).sort()
for (const file of files) {
  const base = path.basename(file)
  if (base.startsWith('_')) continue
  try {
    const url = `${pathToFileURL(file).href}?update=${Date.now()}`
    const mod = await import(url)
    const handler = mod?.default
    if (typeof handler !== 'function') continue
    const patterns = normalizePatterns(handler, file)
    const name = patterns[0] || base.toLowerCase()
    entries.push({ handler, patterns, name })
    for (const p of patterns) {
      if (!commandMap.has(p)) commandMap.set(p, handler)
      if (!commandMeta.has(p)) commandMeta.set(p, { name: p, desc: (handler.help && handler.help[0]) || base, category: handler.tags?.[0] || 'senku' })
    }
  } catch (error) {
    moduleErrors.push(`${base}: ${error.message}`)
  }
}

// Reserved names taken by BOTCRAFT plugins.
const reserved = new Set(registeredCommands.keys())
for (const file of (await walk(PLUGINS_ROOT)).sort()) {
  if (file <= SELF_FILE) continue
  try {
    const mod = await import(pathToFileURL(file).href)
    const plugin = mod?.default || mod?.plugin || mod
    if (plugin?.name) reserved.add(String(plugin.name).toLowerCase().trim())
    const aliases = Array.isArray(plugin?.alias) ? plugin.alias : String(plugin?.alias || '').split(',')
    for (const a of aliases) {
      const al = String(a).toLowerCase().trim()
      if (al) reserved.add(al)
    }
  } catch {
    /* ignore */
  }
}

// Todos los comandos de SENKU quedan activos con su nombre directo (.play,
// .menu, .update, etc.) y sobrescriben a los del bot con el mismo nombre.
const senkuAllMap = new Map(commandMap)
commandMap.delete('senku')
commandMeta.delete('senku')

const senkuCommands = []
for (const entry of entries) {
  const active = entry.patterns.filter((p) => p !== 'senku')
  if (!active.length) continue
  const handler = entry.handler
  const help = Array.isArray(handler.help) ? handler.help.map(String) : []
  const rawTags = Array.isArray(handler.tags) ? handler.tags : handler.tags ? [handler.tags] : []
  const tags = rawTags.map((t) => String(t).toLowerCase().trim()).filter(Boolean)
  for (const name of active) {
    senkuCommands.push({
      name,
      aliases: active.filter((p) => p !== name),
      desc: help[0] || entry.name,
      usage: help[0] || name,
      tags: tags.length ? [...new Set(tags)] : ['otros'],
      senku: true
    })
  }
}
global.senkuCommands = senkuCommands

// Expose a global plugins object for SENKU menus: BOTCRAFT plugins plus the
// ported SENKU commands with their help/tags.
try {
  const obj = {}
  for (const v of registeredCommands.values()) {
    obj[v.name] = {
      ...v,
      help: [v.usage || v.name],
      tags: [v.category || 'otros']
    }
  }
  for (const cmd of senkuCommands) {
    obj[cmd.name] = { name: cmd.name, help: [cmd.usage], tags: cmd.tags, desc: cmd.desc }
  }
  global.plugins = obj
} catch {}

const findEntry = (cmdKey) => {
  const lower = String(cmdKey || '').toLowerCase().trim()
  // exact map
  if (commandMap.has(lower)) return commandMap.get(lower)
  // regex/alias fallback: search entries
  for (const e of entries) {
    for (const p of e.patterns) {
      if (p === lower) return e.handler
    }
  }
  return null
}

// El comando .update lo maneja el actualizador propio del bot (con git o ZIP
// y sin cerrar el proceso). SENKU sigue disponible con `.senku update`.
const BOT_OWNED_COMMANDS = new Set(['update', 'actualizar', 'fix'])

export default {
  name: 'senku',
  alias: [...senkuAllMap.keys()].filter((k) => k !== 'senku' && !BOT_OWNED_COMMANDS.has(k)),
  override: true,
  category: 'extras',
  desc: 'Comandos portados del repositorio SENKU-BOT',
  usage: 'senku | <comando>',
  cooldown: 0,
  async run(m, context) {
    const cmdKey = String(context?.command || '').toLowerCase().trim()
    let handler = findEntry(cmdKey)
    let senkuArgs = context?.args ?? []
    let senkuText = context?.text ?? senkuArgs.join(' ')
    let senkuCommand = context?.command
    // `.senku <comando> ...` ejecuta cualquier comando SENKU, incluidos los
    // que tienen el mismo nombre que un comando propio del bot.
    if (!handler && cmdKey === 'senku' && senkuArgs.length) {
      const sub = String(senkuArgs[0]).toLowerCase()
      const subHandler = senkuAllMap.get(sub) || findEntry(sub)
      if (subHandler) {
        handler = subHandler
        senkuCommand = sub
        senkuArgs = senkuArgs.slice(1)
        senkuText = senkuText.replace(/^\S+\s*/, '')
      }
    }
    if (!handler) {
      const list = [...senkuAllMap.keys()].sort().join(', ')
      await m
        .reply(
          `📦 *Comandos SENKU disponibles (${senkuAllMap.size})*\n\n${list}\n\nUsa el comando directamente, ej: *.ngl texto*, o con prefijo *.senku <comando>* y *.menu* para ver las categorías.`
        )
        .catch(() => {})
      return
    }
    // Permisos declarados por el plugin de SENKU.
    if ((handler.rowner || handler.owner) && !context?.isOwner) {
      await m.reply('🚫 Este comando es exclusivo del *propietario* del bot.').catch(() => {})
      return
    }
    if (handler.group && !m.isGroup) {
      await m.reply('🚫 Este comando solo funciona en *grupos*.').catch(() => {})
      return
    }
    if (handler.admin && m.isGroup && !context?.isAdmin && !context?.isOwner) {
      await m.reply('🚫 Necesitas ser *administrador* del grupo para usar este comando.').catch(() => {})
      return
    }
    if (handler.botAdmin && !context?.isBotAdmin) {
      await m.reply('🚫 Necesito ser *administrador* del grupo para hacer eso.').catch(() => {})
      return
    }
    const senkuContext = {
      ...context,
      conn: context?.conn || global.conn,
      text: senkuText,
      usedPrefix: context?.usedPrefix ?? context?.prefix ?? '.',
      command: senkuCommand,
      args: senkuArgs,
      prefix: context?.prefix ?? context?.usedPrefix ?? '.',
      participants: context?.metadata?.participants || context?.participants || [],
      isOwner: context?.isOwner,
      isAdmin: context?.isAdmin,
      isBotAdmin: context?.isBotAdmin,
      isGroup: context?.isGroup,
      chat: context?.chat,
      user: context?.user,
      m
    }
    // Set global.conn for SENKU handlers that reference it
    if (senkuContext.conn) {
      global.conn = senkuContext.conn
      // SENKU usa conn.user.jid; esta librería usa conn.user.id.
      if (senkuContext.conn.user && !senkuContext.conn.user.jid && senkuContext.conn.user.id) {
        senkuContext.conn.user.jid = senkuContext.conn.user.id
      }
    }
    global.botname = config.botName
    try {
      await handler(m, senkuContext)
    } catch (error) {
      await m.reply(`❌ *Error en ${cmdKey}*\n\n${error?.message || 'Error desconocido'}`).catch(() => {})
    }
  }
}
