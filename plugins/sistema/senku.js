import fs from 'fs-extra'
import path from 'path'
import { pathToFileURL } from 'url'
import { jidDecode, jidNormalizedUser } from 'yo-soy-yo-baileys'
import { fileTypeFromBuffer } from 'file-type'
import { toAudio } from '../../vendor/senku-bot/lib/converter.js'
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
// Algunos plugins viejos de SENKU usan esta variable global (adorno del canal).
if (typeof global.rcanal === 'undefined') global.rcanal = null
global.conn = global.conn || null
global.conns = global.conns || []
global.api = global.api || 'free_key'
global.apiadonix = global.apiadonix || 'https://apiadonix.kozow.com'
global.mayapi = global.mayapi || 'https://mayapi.ooguy.com'
global.db = global.db || { data: { users: {}, chats: {}, settings: {} }, chain: null, READ: null }
if (!global.db.data) global.db.data = { users: {}, chats: {}, settings: {} }

// Comandos propios del bot que SENKU NO puede pisar (si no, .code/.qr abren
// el vinculador viejo de SENKU y falla).
const BOT_OWNED_COMMANDS = new Set([
  'update', 'actualizar', 'fix',
  'code', 'codigo', 'código', 'pairing', 'subcode', 'vincular',
  'qr', 'addsub', 'subbot', 'subadd', 'nuevosub', 'delsub', 'subdel', 'delsubbot',
  'subbots', 'sublist', 'subinfo', 'subpausa', 'subname', 'reloadsubbots',
  's', 'sticker', 'stiker'
])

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
  const active = entry.patterns.filter((p) => p !== 'senku' && !BOT_OWNED_COMMANDS.has(p))
  if (!active.length) continue
  const handler = entry.handler
  const help = Array.isArray(handler.help) ? handler.help.map(String) : []
  const rawTags = Array.isArray(handler.tags) ? handler.tags : handler.tags ? [handler.tags] : []
  const tags = rawTags.map((t) => String(t).toLowerCase().trim()).filter(Boolean)
  // Un solo comando por plugin; los demás patrones son alias (evita duplicados en el menú).
  senkuCommands.push({
    name: active[0],
    aliases: active.slice(1),
    desc: help[0] || entry.name,
    usage: help[0] || active[0],
    tags: tags.length ? [...new Set(tags)] : ['otros'],
    senku: true
  })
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
  // global.plugins conserva todos los patrones de SENKU (incluidos alias) para búsquedas.
  for (const [pattern] of senkuAllMap.entries()) {
    const meta = commandMeta.get(pattern)
    obj[pattern] = { name: pattern, help: [meta?.desc || pattern], tags: meta ? [meta.category || 'otros'] : ['otros'], desc: meta?.desc || pattern }
  }
  global.plugins = obj
} catch {}

// Compatibilidad SENKU: añade a `conn` los métodos que los plugins portados
// esperan (decodeJid, getName, reply, getFile, sendFile, chats, user.jid).
const patchConn = (conn) => {
  if (!conn || typeof conn !== 'object') return conn
  if (!conn.chats || typeof conn.chats !== 'object') conn.chats = {}
  if (conn.user && !conn.user.jid && conn.user.id) conn.user.jid = conn.user.id
  if (typeof conn.decodeJid !== 'function') {
    conn.decodeJid = (jid) => {
      if (!jid) return ''
      if (typeof jid === 'object') {
        jid = jid._serialized || jid.id || (jid.user && jid.server ? `${jid.user}@${jid.server}` : '')
      }
      if (typeof jid !== 'string') return ''
      if (/:\d+@/gi.test(jid)) {
        try {
          const decode = jidDecode(jid) || {}
          return (decode.user && decode.server) ? `${decode.user}@${decode.server}` : jidNormalizedUser(jid)
        } catch {
          return jidNormalizedUser(jid)
        }
      }
      try { return jidNormalizedUser(jid) } catch { return jid }
    }
  }
  if (typeof conn.getName !== 'function') {
    conn.getName = (jid, withoutContact = false) => {
      try {
        if (!jid || typeof jid !== 'string' || jid.includes('No SenderKeyRecord')) return ''
        const id = conn.decodeJid(jid)
        if (typeof id === 'string' && id.endsWith('@g.us')) {
          return new Promise(async (resolve) => {
            try {
              let v = (conn.chats && conn.chats[id]) || {}
              if (!(v.name || v.subject)) {
                try { v = await conn.groupMetadata(id).catch(() => ({})) } catch { v = v || {} }
              }
              resolve(v.name || v.subject || '')
            } catch { resolve('') }
          })
        }
        const v =
          id === '0@s.whatsapp.net' ? { jid: id, vname: 'WhatsApp' } :
          (conn.user && (id === conn.user.id || id === conn.user.jid)) ? conn.user :
          (conn.chats && conn.chats[id]) || {}
        return (withoutContact ? '' : v.name) || v.subject || v.vname || v.notify || v.verifiedName || ''
      } catch { return '' }
    }
  }
  if (typeof conn.reply !== 'function') {
    conn.reply = async (jid, text, quoted, options = {}) => {
      try {
        return await conn.sendMessage(jid, { text }, { quoted, ...options })
      } catch (e) {
        return await conn.sendMessage(jid, { text }).catch(() => {})
      }
    }
  }
  if (typeof conn.getFile !== 'function') {
    conn.getFile = async (PATH, saveToFile = false) => {
      let res
      let filename
      const data = Buffer.isBuffer(PATH)
        ? PATH
        : PATH instanceof ArrayBuffer
          ? Buffer.from(PATH)
          : /^data:.*?\/.*?;base64,/i.test(PATH)
            ? Buffer.from(String(PATH).split(',')[1], 'base64')
            : /^https?:\/\//.test(PATH)
              ? await (async () => { res = await fetch(PATH); return Buffer.from(await res.arrayBuffer()) })()
              : (fs.existsSync ? (fs.existsSync(PATH) ? ((filename = PATH), fs.readFileSync(PATH)) : null) : null)
      if (!Buffer.isBuffer(data)) throw new TypeError('Result is not a buffer')
      const type = (await fileTypeFromBuffer(data)) || { mime: 'application/octet-stream', ext: 'bin' }
      if (data && saveToFile && !filename) {
        filename = path.join(process.cwd(), 'tmp', `${Date.now()}.${type.ext}`)
        await fs.ensureDir(path.dirname(filename))
        await fs.writeFile(filename, data)
      }
      return { res, filename, ...type, data, deleteFile() { return filename && fs.unlink(filename).catch(() => {}) } }
    }
  }
  if (typeof conn.sendFile !== 'function') {
    conn.sendFile = async (jid, pathInput, filename = '', caption = '', quoted, ptt = false, options = {}) => {
      try {
        const type = await conn.getFile(pathInput, true)
        let { res, data: file, filename: pathFile } = type
        const opt = {}
        if (quoted) opt.quoted = quoted
        if (!type) options.asDocument = true
        let mtype = ''
        let mimetype = options.mimetype || type.mime
        let convert
        if (/webp/.test(type.mime) || (/image/.test(type.mime) && options.asSticker)) mtype = 'sticker'
        else if (/image/.test(type.mime) || (/webp/.test(type.mime) && options.asImage)) mtype = 'image'
        else if (/video/.test(type.mime)) mtype = 'video'
        else if (/audio/.test(type.mime)) {
          try {
            const conv = await toAudio(file, type.ext)
            file = conv.data
            pathFile = conv.filename
            mtype = 'audio'
            mimetype = options.mimetype || 'audio/mpeg; codecs=opus'
          } catch { mtype = 'document' }
        } else mtype = 'document'
        if (options.asDocument) mtype = 'document'
        delete options.asSticker; delete options.asLocation; delete options.asVideo; delete options.asDocument; delete options.asImage
        const message = { ...options, caption, ptt, [mtype]: { url: pathFile }, mimetype, fileName: filename || (pathFile ? String(pathFile).split('/').pop() : '') }
        let m
        try { m = await conn.sendMessage(jid, message, { ...opt, ...options }) }
        catch (e) { console.error(e); m = null }
        finally {
          if (!m) {
            try { m = await conn.sendMessage(jid, { ...message, [mtype]: file }, { ...opt, ...options }) } catch { m = null }
          }
          file = null
          return m
        }
      } catch (e) {
        console.error(e)
        return null
      }
    }
  }
  return conn
}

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
      senkuContext.conn = patchConn(senkuContext.conn)
      global.conn = senkuContext.conn
      context.conn = senkuContext.conn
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
