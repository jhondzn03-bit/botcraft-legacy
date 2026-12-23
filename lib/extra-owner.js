/**
 * Comandos extra del owner: respaldo, baneos, difusión, gestión de plugins,
 * grupos, owners extra, subbots, inspección y apagado.
 */
import path from 'path'
import fs from 'fs-extra'
import config from '../config.js'
import db from './database.js'
import {
  bareJid,
  digitsOf,
  resolveTargetJid,
  targetNumber,
  sleep
} from './functions.js'
import {
  CATEGORIES,
  getByCategory,
  getPlugin,
  loadPlugins,
  reloadPlugin
} from './plugins.js'
import { listSubs, reloadSubs, subCount } from './subbots.js'

const PLUGIN_DIR = path.resolve('plugins')
const option = (text = '', args = []) => {
  const raw = String(text || args?.join(' ') || '').trim().toLowerCase()
  if (!raw) return ''
  const first = raw.split(/\s+/)[0]
  if (['on', 'si', 'sí', '1', 'activar', 'enable'].includes(first)) return 'on'
  if (['off', 'no', '0', 'desactivar', 'disable'].includes(first)) return 'off'
  return ''
}

const extraOwners = () => {
  if (!Array.isArray(db.data.settings.extraOwners)) db.data.settings.extraOwners = []
  return db.data.settings.extraOwners
}

const bannedChats = () => {
  if (!Array.isArray(db.data.settings.bannedChats)) db.data.settings.bannedChats = []
  return db.data.settings.bannedChats
}

const customCommands = () => {
  if (!db.data.customCommands || typeof db.data.customCommands !== 'object') db.data.customCommands = {}
  return db.data.customCommands
}

const findPluginFile = async (name) => {
  const plugin = getPlugin(name)
  if (plugin?.file && (await fs.pathExists(plugin.file))) return plugin.file
  const base = String(name || '').replace(/\.js$/i, '')
  const stack = [PLUGIN_DIR]
  while (stack.length) {
    const dir = stack.pop()
    const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => [])
    for (const entry of entries) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) stack.push(full)
      else if (entry.name === `${base}.js`) return full
    }
  }
  return ''
}

const allGroups = async (conn) => {
  try {
    const data = await conn.groupFetchAllParticipating()
    return Object.keys(data || {})
  } catch {
    return []
  }
}

const broadcast = async (m, ctx, label) => {
  const { conn, text = '', args = [] } = ctx
  const body = String(text || '').trim()
  const quoted = m.quoted
  if (!body && !quoted?.isMedia) {
    return m.reply(`📢 Uso: *${ctx.prefix}${label} <mensaje>* o responde a una imagen/video/audio con *${label}*.`)
  }
  const groups = await allGroups(conn)
  if (!groups.length) return m.reply('⚠️ No hay grupos donde pueda enviar la difusión.')

  let payload = { text: body }
  if (quoted?.isMedia) {
    try {
      const buffer = await quoted.download()
      const type = String(quoted.mtype || '')
      if (type.includes('image')) payload = { image: buffer, caption: body }
      else if (type.includes('video')) payload = { video: buffer, caption: body }
      else if (type.includes('audio')) payload = { audio: buffer, mimetype: 'audio/mpeg', ptt: false }
      else if (type.includes('sticker')) payload = { sticker: buffer }
      else payload = { document: buffer, mimetype: quoted.mimetype || 'application/octet-stream', fileName: 'archivo' }
    } catch {
      payload = { text: body || '📢 Difusión' }
    }
  }

  await m.reply(`📢 Enviando difusión a *${groups.length}* grupo(s)...`)
  let sent = 0
  for (const group of groups) {
    try {
      await conn.sendMessage(group, payload)
      sent += 1
      await sleep(400)
    } catch {
      /* sigue con el siguiente grupo */
    }
  }
  return m.reply(`✅ Difusión enviada a *${sent}/${groups.length}* grupo(s).`)
}

export const extraOwner = async (command, m, ctx = {}) => {
  const { conn, text = '', args = [], prefix = '.', db: ctxDb = db } = ctx

  if (command === 'autoadm' || command === 'autoadmin') {
    const opt = option(text, args)
    const current = db.data.settings.autoadmin === true
    if (!opt) {
      return m.reply(`⚙️ autoadmin: *${current ? 'ON' : 'OFF'}*\n\nUsa *${prefix}autoadmin on* u *${prefix}autoadmin off*.`)
    }
    db.data.settings.autoadmin = opt === 'on'
    db.scheduleSave(500)
    return m.reply(`⚙️ autoadmin: *${db.data.settings.autoadmin ? 'ON' : 'OFF'}*`)
  }

  if (command === 'backup') {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const dir = path.join('backups', `backup-${stamp}`)
    await fs.ensureDir(dir)
    const files = []
    for (const file of ['data/database.json', 'data/spam/store.json', 'config.js']) {
      if (await fs.pathExists(file)) {
        const target = path.join(dir, file.replace(/[\\/]/g, '__'))
        await fs.copy(file, target)
        files.push(file)
      }
    }
    if (await fs.pathExists('data/database.json')) {
      const size = (await fs.stat('data/database.json')).size
      if (size < 40 * 1024 * 1024) {
        await conn
          .sendMessage(
            m.chat,
            {
              document: await fs.readFile('data/database.json'),
              fileName: `database-${stamp}.json`,
              mimetype: 'application/json',
              caption: `💾 Respaldo de la base de datos\n📦 ${(size / 1024).toFixed(1)} KB`
            },
            { quoted: m.raw }
          )
          .catch(() => {})
      }
    }
    return m.reply(
      [
        '💾 *Respaldo creado*',
        '',
        `📁 Carpeta: \`${dir}\``,
        `📄 Archivos: ${files.length ? files.join(', ') : 'ninguno'}`,
        '',
        `— ${config.botName}`
      ].join('\n')
    )
  }

  if (command === 'banchat' || command === 'unbanchat') {
    const list = bannedChats()
    const raw = String(text || '').trim()
    const target = !raw
      ? m.chat
      : raw.includes('@')
        ? raw
        : `${digitsOf(raw)}@s.whatsapp.net`
    if (command === 'banchat') {
      if (!list.includes(target)) list.push(target)
      db.scheduleSave(500)
      return m.reply(`🚫 Chat bloqueado: *${target}*\n\nEl bot ignorará los mensajes de ese chat.`)
    }
    db.data.settings.bannedChats = list.filter((item) => item !== target)
    db.scheduleSave(500)
    return m.reply(`✅ Chat desbloqueado: *${target}*`)
  }

  if (command === 'banuser' || command === 'unbanuser') {
    const target = resolveTargetJid(m, text) || (digitsOf(text) ? `${digitsOf(text)}@s.whatsapp.net` : '')
    if (!target) return m.reply(`⚙️ Uso: *${prefix}${command} @usuario* o *${prefix}${command} 50312345678*`)
    const user = db.user(target)
    user.banned = command === 'banuser'
    db.scheduleSave(500)
    return m.reply(
      command === 'banuser'
        ? `🚫 Usuario baneado: *${bareJid(target)}*`
        : `✅ Usuario desbaneado: *${bareJid(target)}*`
    )
  }

  if (['bcgc', 'bcgc2', 'difusiongrupos', 'reunionstaff'].includes(command)) {
    return broadcast(m, ctx, command)
  }

  if (command === 'cleartmp') {
    const dir = config.paths?.tmpDir || 'tmp'
    await fs.ensureDir(dir)
    const entries = await fs.readdir(dir).catch(() => [])
    let removed = 0
    for (const entry of entries) {
      if (entry === '.gitkeep') continue
      await fs.remove(path.join(dir, entry)).catch(() => {})
      removed += 1
    }
    return m.reply(`🧹 Archivos temporales eliminados: *${removed}*`)
  }

  if (command === 'creategroup') {
    const raw = String(text || '').trim()
    const numbers = new Set()
    for (const jid of m.mentionedJid || []) {
      const number = targetNumber({ mentionedJid: [jid] }, '', ctx.metadata)
      if (number) numbers.add(number)
    }
    const explicit = raw.match(/\+?\d[\d\s-]{6,}\d/g) || []
    for (const item of explicit) {
      const number = digitsOf(item)
      if (number.length >= 8 && number.length <= 15) numbers.add(number)
    }
    const subject = raw.replace(/\+?\d[\d\s-]{6,}\d/g, '').replace(/@\S+/g, '').trim() || `Grupo de ${config.botName}`
    const participants = [...numbers].map((number) => `${number}@s.whatsapp.net`)
    if (!participants.length) {
      return m.reply(`⚙️ Uso: *${prefix}creategroup <nombre> @usuario1 @usuario2*`)
    }
    try {
      const group = await conn.groupCreate(subject, participants)
      let link = ''
      try {
        const code = await conn.groupInviteCode(group.id)
        link = `\n🔗 https://chat.whatsapp.com/${code}`
      } catch {
        /* sin enlace */
      }
      return m.reply(`✅ Grupo creado: *${subject}*\n🆔 ${group.id}${link}`)
    } catch (error) {
      return m.reply(`❌ No pude crear el grupo: ${String(error.message || error).slice(0, 180)}`)
    }
  }

  if (['setcmd', 'delcmd', 'listcmd', 'lockcmd', 'unlockcmd'].includes(command)) {
    const store = customCommands()
    if (command === 'listcmd') {
      const entries = Object.entries(store)
      if (!entries.length) return m.reply('📭 No hay comandos personalizados guardados.')
      return m.reply(
        [
          `📜 *COMANDOS PERSONALIZADOS* — ${config.botName}`,
          '',
          ...entries.map(([name, item]) => `• *${prefix}${name}* ${item.locked ? '🔒' : '🔓'} — ${String(item.text).slice(0, 60)}`)
        ].join('\n')
      )
    }
    const raw = String(text || '').trim()
    const first = raw.split(/\s+/)[0]?.toLowerCase() || ''
    if (!first) return m.reply(`⚙️ Uso: *${prefix}${command} <nombre> [texto]*`)
    if (command === 'setcmd') {
      const content = raw.slice(first.length).trim() || m.quoted?.body || ''
      if (!content) return m.reply(`⚙️ Uso: *${prefix}setcmd <nombre> <respuesta>*`)
      store[first] = { text: content.slice(0, 2000), locked: Boolean(store[first]?.locked) }
      db.scheduleSave(500)
      return m.reply(`✅ Comando personalizado *${prefix}${first}* guardado.`)
    }
    if (!store[first]) return m.reply(`⚠️ No existe el comando personalizado *${first}*.`)
    if (command === 'delcmd') {
      delete store[first]
      db.scheduleSave(500)
      return m.reply(`🗑️ Comando personalizado *${first}* eliminado.`)
    }
    store[first].locked = command === 'lockcmd'
    db.scheduleSave(500)
    return m.reply(`🔒 Comando *${first}* ${store[first].locked ? 'bloqueado (solo admins/owner)' : 'desbloqueado'}.`)
  }

  if (command === 'deleteplugin') {
    const name = String(text || '').trim()
    if (!name) return m.reply(`⚙️ Uso: *${prefix}deleteplugin <comando>*`)
    const file = await findPluginFile(name)
    if (!file) return m.reply(`⚠️ No encontré el plugin *${name}*.`)
    await fs.remove(file).catch(() => {})
    await reloadPlugin(file)
    return m.reply(`🗑️ Plugin eliminado: \`${path.relative(process.cwd(), file)}\``)
  }

  if (command === 'renameplugin') {
    const [oldName, newName] = String(text || '').trim().split(/\s+/)
    if (!oldName || !newName) return m.reply(`⚙️ Uso: *${prefix}renameplugin <archivo> <nuevo_nombre>*`)
    if (!/^[\w-]+$/i.test(newName)) return m.reply('⚠️ El nuevo nombre debe tener solo letras, números, _ o -.')
    const file = await findPluginFile(oldName)
    if (!file) return m.reply(`⚠️ No encontré el plugin *${oldName}*.`)
    const target = path.join(path.dirname(file), `${newName}.js`)
    if (await fs.pathExists(target)) return m.reply('⚠️ Ya existe un archivo con ese nombre.')
    const source = await fs.readFile(file, 'utf8')
    await fs.writeFile(target, source.replace(/name:\s*['"][^'"]+['"]/, `name: '${newName}'`))
    await fs.remove(file)
    await reloadPlugin(file)
    const ok = await reloadPlugin(target)
    return m.reply(
      ok
        ? `✅ Plugin renombrado a *${newName}*.`
        : `⚠️ Archivo renombrado, pero no se pudo cargar. Revisa \`${path.relative(process.cwd(), target)}\`.`
    )
  }

  if (command === 'saveplugin') {
    const raw = String(text || '').trim()
    const first = raw.split(/\s+/)[0] || ''
    if (!first) return m.reply(`⚙️ Uso: responde a un mensaje con código y envía *${prefix}saveplugin <nombre>*`)
    if (!/^[\w-]+$/i.test(first)) return m.reply('⚠️ El nombre debe tener solo letras, números, _ o -.')
    const code = raw.slice(first.length).trim() || m.quoted?.body || ''
    if (!code) return m.reply('⚠️ No encontré el código del plugin. Responde a un mensaje con el código.')
    let file = await findPluginFile(first)
    if (!file) file = path.join(PLUGIN_DIR, 'owner', `${first}.js`)
    await fs.ensureDir(path.dirname(file))
    await fs.writeFile(file, code)
    const ok = await reloadPlugin(file)
    return m.reply(
      ok
        ? `✅ Plugin *${first}* guardado y recargado.`
        : `⚠️ Plugin guardado en \`${path.relative(process.cwd(), file)}\`, pero no se pudo cargar. Revisa la sintaxis.`
    )
  }

  if (command === 'verplugin') {
    const name = String(text || '').trim().toLowerCase()
    if (!name) return m.reply(`⚙️ Uso: *${prefix}verplugin <comando>*`)
    const plugin = getPlugin(name)
    if (!plugin) return m.reply(`⚠️ No existe el comando *${name}*.`)
    return m.reply(
      [
        `🧩 *PLUGIN: ${plugin.name}*`,
        '',
        `📂 Categoría: *${plugin.category}*`,
        `📝 Desc: ${plugin.desc}`,
        `📖 Uso: ${plugin.usage}`,
        `🔐 Flags: ${[
          plugin.owner && 'owner',
          plugin.admin && 'admin',
          plugin.botAdmin && 'botAdmin',
          plugin.group && 'grupo',
          plugin.private && 'privado',
          plugin.nsfw && 'nsfw'
        ]
          .filter(Boolean)
          .join(', ') || 'ninguno'}`,
        `🔁 Alias: ${plugin.alias?.length ? plugin.alias.join(', ') : 'ninguno'}`,
        `📄 Archivo: \`${path.relative(process.cwd(), plugin.file || '')}\``
      ].join('\n')
    )
  }

  if (command === 'replugin') {
    const name = String(text || '').trim().toLowerCase()
    if (!name || ['all', 'todo', 'todos'].includes(name)) {
      const result = await loadPlugins(PLUGIN_DIR)
      return m.reply(`♻️ Plugins recargados: *${result.loaded}*\n🔑 Comandos: *${result.total}*\n⚠️ Errores: *${result.errors.length}*`)
    }
    const file = await findPluginFile(name)
    if (!file) return m.reply(`⚠️ No encontré el plugin *${name}*.`)
    const ok = await reloadPlugin(file)
    return m.reply(ok ? `♻️ Plugin *${name}* recargado.` : `❌ No pude recargar *${name}*. Revisa la sintaxis.`)
  }

  if (command === 'nameplugins') {
    const category = String(text || '').trim().toLowerCase()
    if (category) {
      const list = getByCategory(category)
      if (!list.length) return m.reply(`⚠️ No hay plugins en la categoría *${category}*.`)
      return m.reply(
        [`🧩 *${category.toUpperCase()}* (${list.length})`, '', ...list.map((plugin) => `• ${plugin.name}`)].join('\n')
      )
    }
    const lines = [`🧩 *PLUGINS POR CATEGORÍA* — ${config.botName}`, '']
    let total = 0
    for (const item of CATEGORIES) {
      const list = getByCategory(item.id)
      total += list.length
      lines.push(`• *${item.id}*: ${list.length}`)
    }
    lines.push('', `📊 Total: *${total}*`)
    return m.reply(lines.join('\n'))
  }

  if (command === 'exit') {
    await m.reply(`🛑 Apagando *${config.botName}*...\n\nEl hosting debe reiniciar el proceso.`)
    await db.flush()
    await sleep(1200)
    process.exit(0)
  }

  if (command === 'inspect') {
    const raw = String(text || '').trim()
    if (raw) {
      const target = resolveTargetJid(m, raw) || (digitsOf(raw) ? `${digitsOf(raw)}@s.whatsapp.net` : '')
      if (!target) return m.reply(`⚙️ Uso: *${prefix}inspect @usuario | número*`)
      const user = db.user(target)
      const lines = [
        `🔍 *INSPECCIÓN DE USUARIO*`,
        '',
        `🆔 JID: \`${target}\``,
        `👤 Nombre: ${user.name || 'Desconocido'}`,
        `💰 Cartera: ${user.coins || 0}`,
        `🏦 Banco: ${user.bank || 0}`,
        `⭐ XP: ${user.xp || 0}`,
        `🚫 Baneado: ${user.banned ? 'Sí' : 'No'}`,
        `🌍 País: ${user.country || '—'}`
      ]
      return m.reply(lines.join('\n'))
    }
    if (!m.isGroup) {
      const user = db.user(m.sender)
      return m.reply(`🔍 *TU PERFIL*\n\n🆔 ${m.sender}\n💰 ${user.coins || 0}\n⭐ XP: ${user.xp || 0}\n🚫 Baneado: ${user.banned ? 'Sí' : 'No'}`)
    }
    const participants = ctx.metadata?.participants || []
    const admins = participants.filter((p) => p.admin).length
    return m.reply(
      [
        `🔍 *INSPECCIÓN DEL GRUPO*`,
        '',
        `🏷️ Nombre: *${ctx.metadata?.subject || '—'}*`,
        `🆔 ID: \`${m.chat}\``,
        `👥 Miembros: *${participants.length}*`,
        `🛡️ Admins: *${admins}*`,
        `📝 Descripción: ${ctx.metadata?.desc || '—'}`
      ].join('\n')
    )
  }

  if (command === 'listjadibot') {
    const subs = listSubs()
    const max = Number(db.data.settings.maxSubs || 0)
    if (!subs.length) return m.reply('🤖 No hay subbots registrados.')
    return m.reply(
      [
        `🤖 *SUBBOTS* (${subs.length}${max ? `/${max}` : ''})`,
        '',
        ...subs.map(
          (sub, index) =>
            `${index + 1}. +${sub.number}${sub.name ? ` · ${sub.name}` : ''} — ${sub.connected ? '🟢 conectado' : sub.paused ? '⏸️ pausado' : '🔴 desconectado'}`
        )
      ].join('\n')
    )
  }

  if (command === 'maxsubs') {
    const raw = String(text || '').trim()
    const current = Number(db.data.settings.maxSubs || 0)
    const value = Number(digitsOf(raw))
    if (!raw || !Number.isFinite(value) || value <= 0) {
      return m.reply(
        `🤖 Límite de subbots: *${current || 'sin límite'}*\n\nUsa *${prefix}maxsubs <número>* para cambiarlo.`
      )
    }
    db.data.settings.maxSubs = value
    db.scheduleSave(500)
    return m.reply(`✅ Límite de subbots: *${value}* (actualmente hay *${subCount()}* registrados).`)
  }

  if (['o+', 'oadd', 'o-', 'okick'].includes(command)) {
    const raw = String(text || '').trim()
    const target = targetNumber(m, raw, ctx.metadata) || digitsOf(raw)
    if (!target) return m.reply(`⚙️ Uso: *${prefix}${command} @usuario | número*`)
    const list = extraOwners()
    if (command === 'o+' || command === 'oadd') {
      if (!list.includes(target)) list.push(target)
      db.scheduleSave(500)
      return m.reply(`👑 Owner extra agregado: *+${target}*`)
    }
    const isConfigOwner = config.owners.some((owner) => digitsOf(owner.number) === target)
    if (isConfigOwner) return m.reply('⚠️ Ese número es owner fijo del config y no se puede quitar.')
    db.data.settings.extraOwners = list.filter((item) => item !== target)
    db.scheduleSave(500)
    return m.reply(`✅ Owner extra eliminado: *+${target}*`)
  }

  if (command === 'reconnectbots') {
    const subs = listSubs()
    await reloadSubs(conn)
    return m.reply(`♻️ Reconectando *${subs.length}* subbot(s)...`)
  }

  return m.reply(`⚠️ Comando *${command}* no reconocido.`)
}
