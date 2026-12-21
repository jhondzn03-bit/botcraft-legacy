import config from '../../config.js'
import db from '../../lib/database.js'
import { featureHelp, findFeature, FEATURES } from '../../lib/features.js'
import { sendButtons } from '../../lib/buttons.js'

export const toggleFeature = async (m, { args, text, chat, prefix, command, conn }) => {
  const p = prefix || config.prefix[0] || '.'
  const value = command === 'on' || command === 'enable' || command === 'activar'
  const raw = String(args?.[0] || text || '').trim()
  const feature = findFeature(raw)

  if (!raw || !feature) {
    const helpText = featureHelp(p, chat || {})
    if (!conn) return m.reply(helpText)
    const action = command || 'on'
    return sendButtons(conn, m.chat, {
      text: helpText,
      buttons: FEATURES.map((item) => ({ text: `${item.emoji} ${item.label}`, id: `${action} ${item.id}` })),
      quoted: m.raw
    })
  }
  if (!chat) return m.reply(config.messages.onlyGroup)

  feature.set(chat, value)
  db.scheduleSave(500)
  const label = `${feature.emoji} *${feature.label}*`
  return m.reply(
    value
      ? `✅ ${label} activado en este grupo.\n\n> ${feature.desc}`
      : `🚫 ${label} desactivado en este grupo.\n\n> ${feature.desc}\n\n_Usa *${p}on ${feature.id}* para volver a encenderlo._`
  )
}

export const featureList = () => FEATURES

export default {
  name: 'on',
  alias: ['enable', 'activar', 'encender'],
  category: 'admin',
  desc: 'Enciende funciones del grupo (welcome, bye, antilink, antiarabes, modoadmin, detect, nsfw)',
  usage: 'on <función>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, context) {
    return toggleFeature(m, context)
  }
}
