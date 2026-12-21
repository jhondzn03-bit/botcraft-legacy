import config from '../../config.js'
import {
  getActive,
  joinVs,
  registerBoard,
  renderVs,
  resetVs
} from '../../lib/vs.js'
import { bareJid, isGroupAdmin } from '../../lib/functions.js'

export default {
  name: 'apuntar',
  alias: ['resetvs', 'listavs'],
  category: 'juegos',
  desc: 'Anota tu nombre en la lista de vs, muestra la lista o la reinicia',
  usage: 'apuntar <nombre> | listavs | resetvs',
  cooldown: 3,
  async run(m, { command, text, conn, metadata, isOwner }) {
    const active = getActive(m.chat)
    if (command === 'resetvs') {
      if (!active) return m.reply('ℹ️ No hay ninguna lista de vs abierta.')
      const admin = m.isGroup ? isGroupAdmin(metadata, m.sender) : false
      const mine = bareJid(m.sender) === bareJid(active.by)
      if (!isOwner && !admin && !mine) {
        return m.reply('🚫 Solo el líder de la lista o un administrador puede reiniciarla.')
      }
      resetVs(m.chat)
      return m.reply(`♻️ Lista de *${active.label}* reiniciada.`)
    }

    if (!active) {
      return m.reply(
        `ℹ️ No hay ninguna lista de vs abierta.\nAbre una con *${config.prefix[0]}4vs4 5:00 clk*.`
      )
    }

    if (command === 'listavs') {
      const { text: body, mentions } = renderVs(active)
      return conn.sendMessage(m.chat, { text: body, mentions }, { quoted: m.raw })
    }

    const name = String(text || '').trim()
    if (!name) return m.reply('✏️ Escribe tu nombre. Ejemplo: *.apuntar Juan*')
    const result = joinVs(active, m, metadata, name.slice(0, 24))
    if (!result.ok) {
      return m.reply(
        result.reason === 'lleno'
          ? '🚫 La lista y los suplentes ya están llenos.'
          : 'ℹ️ Ya estás anotado en esta lista.'
      )
    }
    const { text: body, mentions } = renderVs(active)
    const sent = await conn.sendMessage(m.chat, { text: body, mentions }, { quoted: m.raw })
    if (sent?.key?.id) {
      active.messageId = sent.key.id
      registerBoard(sent.key.id, m.chat)
    }
    return m.reply(`✅ *${name}* anotado como *${result.role}*.`)
  }
}
