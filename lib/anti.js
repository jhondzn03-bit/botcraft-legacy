/**
 * Comandos anti-* (antiimg, antivideo, antisticker…).
 * Activan o desactivan un campo del grupo en la base de datos.
 */
import db from './database.js'
import { FEATURES } from './features.js'

const optionOf = (text = '', args = []) => {
  const source = String(text || args?.join(' ') || '').trim().toLowerCase()
  if (!source) return ''
  const first = source.split(/\s+/)[0]
  if (['on', 'si', 'sí', '1', 'activar', 'enable'].includes(first)) return 'on'
  if (['off', 'no', '0', 'desactivar', 'disable'].includes(first)) return 'off'
  return ''
}

export const antiCommand = async (featureId, m, ctx = {}) => {
  const { text = '', args = [], chat, prefix = '.' } = ctx
  const feature = FEATURES.find((item) => item.id === featureId)
  if (!feature) return m.reply('⚠️ Función no encontrada.')
  if (!chat) return m.reply('⚠️ Este comando solo funciona en grupos.')
  const option = optionOf(text, args)
  if (!option) {
    return m.reply(
      [
        `${feature.emoji} *${feature.label}*`,
        '',
        `Estado: *${feature.get(chat) ? 'ACTIVADO' : 'DESACTIVADO'}*`,
        `${feature.desc}`,
        '',
        `• ${prefix}${featureId} on`,
        `• ${prefix}${featureId} off`
      ].join('\n')
    )
  }
  const value = option === 'on'
  feature.set(chat, value)
  if (featureId === 'antipalabra' && value && !Array.isArray(chat.antipalabras)) {
    chat.antipalabras = ['puta', 'puto', 'mierda', 'pendejo', 'pendeja', 'cabron', 'cabrón', 'zorra', 'maricon', 'maricón', 'verga', 'chinga']
  }
  db.scheduleSave(500)
  return m.reply(
    value
      ? `✅ ${feature.emoji} *${feature.label}* activado en este grupo.\n\n> ${feature.desc}`
      : `🚫 ${feature.emoji} *${feature.label}* desactivado en este grupo.`
  )
}

export const addBadWord = async (m, ctx = {}) => {
  const { text = '', chat, prefix = '.' } = ctx
  if (!chat) return m.reply('⚠️ Solo en grupos.')
  const word = String(text || '').trim().toLowerCase()
  if (!word) return m.reply(`⚙️ Uso: *${prefix}antipalabra add <palabra>*`)
  if (!Array.isArray(chat.antipalabras)) chat.antipalabras = []
  if (!chat.antipalabras.includes(word)) chat.antipalabras.push(word)
  db.scheduleSave(500)
  return m.reply(`✅ Palabra bloqueada: *${word}*`)
}

export const delBadWord = async (m, ctx = {}) => {
  const { text = '', chat, prefix = '.' } = ctx
  if (!chat) return m.reply('⚠️ Solo en grupos.')
  const word = String(text || '').trim().toLowerCase()
  if (!word) return m.reply(`⚙️ Uso: *${prefix}antipalabra del <palabra>*`)
  if (Array.isArray(chat.antipalabras)) {
    chat.antipalabras = chat.antipalabras.filter((item) => item !== word)
    db.scheduleSave(500)
  }
  return m.reply(`✅ Palabra desbloqueada: *${word}*`)
}
