import config from '../../config.js'

const stripAccents = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export default {
  name: 'edit',
  alias: ['editar'],
  category: 'group',
  desc: 'Edita la configuración del menú del grupo',
  usage: 'edit menu <emojis>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, { chat, text, args }) {
    if (!chat) return m.reply('⚠️ No pude leer la configuración del grupo.')
    const sub = stripAccents(String(args?.[0] || '').toLowerCase())
    if (sub !== 'menu') {
      return m.reply('Uso: *.edit menu* 😀😎🔥')
    }
    // Extraer emojis del texto restante
    const rest = String(text || '').replace(/^menu\b/i, '').trim()
    const emojis = Array.from(rest).filter((ch) => /\p{Extended_Pictographic}/u.test(ch))
    if (!emojis.length) {
      return m.reply('Uso: *.edit menu* 😀😎🔥')
    }
    chat.menuEmojis = emojis
    chat.menuConfig = true
    const unique = [...new Set(emojis)]
    return m.reply(`✅ *Menú actualizado en este grupo.*\n\n${emojis.join(' ')}\n_(${unique.length} emojis; si son menos que las secciones del menú, se repiten en orden)_\n\nPruébalo con *.menu*`)
  }
}
