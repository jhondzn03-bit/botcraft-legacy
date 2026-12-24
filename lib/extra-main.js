/**
 * Comandos extra del menú principal: noticias, panel, categorías,
 * audio de bienvenida/despedida y estadísticas.
 */
import path from 'path'
import fs from 'fs-extra'
import config from '../config.js'
import db from './database.js'
import { commands, getByCategory, getPluginList } from './plugins.js'
import { getUptime } from './functions.js'

const decodeXml = (text = '') =>
  String(text)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, '')
    .trim()

const fetchNews = async (query = '') => {
  const base = query
    ? `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=es-419&gl=US&ceid=US:es-419`
    : 'https://news.google.com/rss?hl=es-419&gl=US&ceid=US:es-419'
  const response = await fetch(base, {
    signal: AbortSignal.timeout(15000),
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; CUERVO GÉMINISBOT/1.0)' }
  })
  if (!response.ok) throw new Error(`Google News respondió ${response.status}`)
  const xml = await response.text()
  const items = []
  const blocks = xml.match(/<item>[\s\S]*?<\/item>/g) || []
  for (const block of blocks.slice(0, 8)) {
    const title = decodeXml((block.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '')
    const link = decodeXml((block.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || '')
    const date = decodeXml((block.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || '')
    if (title) items.push({ title, link, date })
  }
  return items
}

const sanitizeChat = (chat = '') => String(chat).replace(/[^a-zA-Z0-9_-]/g, '_')

export const extraMain = async (command, m, ctx = {}) => {
  const { conn, text = '', args = [], chat, prefix = '.', metadata } = ctx

  if (command === 'admin') {
    const list = getByCategory('admin').filter((plugin) => !plugin.hidden)
    return m.reply(
      [
        `🛡️ *COMANDOS DE ADMIN* — ${config.botName}`,
        '',
        ...list.map((plugin) => `• *${prefix}${plugin.name}* — ${plugin.desc}`)
      ].join('\n')
    )
  }

  if (command === 'dashboard') {
    const users = Object.keys(db.data.users || {}).length
    const chats = Object.keys(db.data.chats || {}).length
    const plugins = getPluginList()
    const groups = ctx.conn?.__subbot ? 0 : '—'
    return m.reply(
      [
        `📊 *PANEL DEL BOT* — ${config.botName}`,
        '',
        `⏱️ Activo: *${getUptime()}*`,
        `👥 Usuarios: *${users}*`,
        `💬 Chats: *${chats}*`,
        `🧩 Plugins: *${plugins.length}*`,
        `🔑 Comandos: *${commands.size}*`,
        `⚙️ ¿Grupo? : ${m.isGroup ? `${metadata?.subject || m.chat} (${metadata?.participants?.length || 0} miembros)` : 'No'}`,
        `🟢 Modo: *${db.data.settings.mode || 'public'}*`,
        `📨 Mensajes: *${db.data.stats?.messages || 0}*`,
        `🛠️ Comandos usados: *${db.data.stats?.commands || 0}*`
      ].join('\n')
    )
  }

  if (command === 'due') {
    return m.reply(
      [
        `👑 *DUEÑO DEL BOT* — ${config.botName}`,
        '',
        ...config.owners.map((owner) => `• ${owner.name || 'Owner'}: https://wa.me/${String(owner.number).replace(/\D/g, '')}`)
      ].join('\n')
    )
  }

  if (command === 'googlenews' || command === 'noticias') {
    const query = String(text || '').trim()
    await m.reply('📰 Buscando noticias...')
    let items = []
    try {
      items = await fetchNews(query)
    } catch (error) {
      return m.reply(`⚠️ No pude leer las noticias: ${String(error.message || error).slice(0, 140)}`)
    }
    if (!items.length) return m.reply('📰 No encontré noticias para esa búsqueda.')
    return m.reply(
      [
        `📰 *NOTICIAS${query ? `: ${query}` : ''}* — ${config.botName}`,
        '',
        ...items.map((item, index) => `${index + 1}. *${item.title}*${item.link ? `\n${item.link}` : ''}`)
      ].join('\n\n')
    )
  }

  if (command === 'gruposofc') {
    return m.reply(
      [
        `🏝️ *GRUPOS Y CANALES OFICIALES* — ${config.botName}`,
        '',
        config.menu?.groupUrl ? `👥 Grupo oficial: ${config.menu.groupUrl}` : '',
        config.menu?.channelUrl ? `📢 Canal oficial: ${config.menu.channelUrl}` : '',
        '💻 Repo: https://github.com/jhondzn03-bit/botcraft-legacy'
      ]
        .filter(Boolean)
        .join('\n')
    )
  }

  if (command === 'script') {
    return m.reply(
      [
        `💻 *SCRIPT DE ${config.botName}*`,
        '',
        'Repositorio oficial:',
        'https://github.com/jhondzn03-bit/botcraft-legacy',
        '',
        `📌 Versión: *${config.version}*`,
        `🐦‍⬛ Tema: Cuervo Géminis`,
        '',
        'Usa *.update* (owner) para actualizar desde GitHub.'
      ].join('\n')
    )
  }

  if (command === 'stickers') {
    const list = getByCategory('stickers')
    return m.reply(
      [
        `🧩 *STICKERS* — ${config.botName}`,
        '',
        ...list.map((plugin) => `• *${prefix}${plugin.name}* — ${plugin.desc}`)
      ].join('\n')
    )
  }

  if (command === 'totalfunciones' || command === 'totalcommands') {
    const list = getPluginList()
    const lines = [`🧩 *FUNCIONES DE ${config.botName}*`, '']
    for (const item of ctx.categories || []) {
      const count = item.commands?.length || 0
      if (count) lines.push(`• *${item.id}*: ${count}`)
    }
    lines.push('', `📊 Plugins: *${list.length}*`, `🔑 Comandos + alias: *${commands.size}*`)
    return m.reply(lines.join('\n'))
  }

  if (command === 'setaudwel' || command === 'setaudbye') {
    if (!chat) return m.reply('⚠️ Este comando solo funciona en grupos.')
    const isWelcome = command === 'setaudwel'
    const field = isWelcome ? 'welcomeAudio' : 'goodbyeAudio'
    const mimeField = isWelcome ? 'welcomeAudioMime' : 'goodbyeAudioMime'
    const label = isWelcome ? 'bienvenida' : 'despedida'
    const raw = String(text || '').trim().toLowerCase()

    if (['off', 'no', 'quitar', 'remove', '0'].includes(raw)) {
      if (chat[field]) {
        const oldPath = chat[field]
        chat[field] = ''
        chat[mimeField] = ''
        db.scheduleSave(500)
        await fs.remove(path.resolve(oldPath)).catch(() => {})
      }
      return m.reply(`🔇 Audio de ${label} desactivado.`)
    }

    const quoted = m.quoted
    if (!quoted || !String(quoted.mtype || '').includes('audio')) {
      return m.reply(
        `🎵 Responde a un audio con *${prefix}${command}* para guardarlo como sonido de ${label}.\nUsa *${prefix}${command} off* para quitarlo.`
      )
    }

    await m.reply(config.messages.wait)
    const buffer = await quoted.download()
    const dir = path.join('data', 'audio')
    await fs.ensureDir(dir)
    const file = path.join(dir, `${isWelcome ? 'wel' : 'bye'}-${sanitizeChat(m.chat)}.audio`)
    await fs.writeFile(file, buffer)
    chat[field] = file
    chat[mimeField] = quoted.mimetype || 'audio/mpeg'
    db.scheduleSave(500)
    return m.reply(
      `✅ Audio de ${label} guardado.\n\nSe enviará cuando ${isWelcome ? 'entre o salga' : 'salga'} alguien del grupo (cuando ${isWelcome ? 'la bienvenida esté activada' : 'la despedida esté activada'}).`
    )
  }

  return m.reply(`⚠️ Comando *${command}* no reconocido.`)
}
