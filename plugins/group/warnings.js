import config from '../../config.js'
import { bareJid, digitsOf, mentionText, resolveTargetJid } from '../../lib/functions.js'

export default {
  name: 'warn',
  alias: ['unwarn', 'resetwarn', 'warnings', 'warns', 'resetwarns', 'advertencias'],
  category: 'group',
  desc: 'Gestiona las advertencias de los miembros del grupo',
  usage: 'warn @usuario | unwarn @usuario | resetwarn | warnings',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, { command, text, chat, metadata }) {
    chat.warns = chat.warns || {}

    if (command === 'warnings' || command === 'warns') {
      const entries = Object.entries(chat.warns).filter(([, count]) => Number(count) > 0)
      return m.reply(
        entries.length
          ? [
              `⚠️ *ADVERTENCIAS — ${config.botName}*`,
              '',
              ...entries.map(([number, count]) => `• +${number}: *${count}/${config.security.maxWarn}*`)
            ].join('\n')
          : '✅ No hay advertencias registradas.'
      )
    }

    if (command === 'resetwarn' || command === 'resetwarns') {
      chat.warns = {}
      return m.reply('♻️ Todas las advertencias fueron eliminadas.')
    }

    const target = resolveTargetJid(m, text)
    if (!target) return m.reply('✏️ Menciona o responde al mensaje del usuario.')
    const number = digitsOf(bareJid(target))
    const usuario = mentionText(target, metadata)

    if (command === 'unwarn') {
      const current = Number(chat.warns[number] || 0)
      if (!current) return m.reply(`✅ ${usuario} no tiene advertencias.`)
      chat.warns[number] = current - 1
      return m.reply(`✅ Advertencia retirada a ${usuario}. Quedan *${chat.warns[number]}/${config.security.maxWarn}*.`)
    }

    const count = Number(chat.warns[number] || 0) + 1
    chat.warns[number] = count
    return m.reply(
      `⚠️ *Advertencia ${count}/${config.security.maxWarn}* para ${usuario}\n\n— ${config.botName}`,
      { mentions: [target] }
    )
  }
}
