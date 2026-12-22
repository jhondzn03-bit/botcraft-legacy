import config from '../../config.js'
// import { sleep, pickRandom, resolveTargetJid } from '../../lib/functions.js'

export default {
  name: 'runtime',
  alias: [],
  category: 'main',
  desc: 'Describe qué hace este comando',
  usage: 'runtime <texto>',
  cooldown: 3,
  // Permisos opcionales (quita el // para activarlos):
  // owner: true,
  // admin: true,
  // botAdmin: true,
  // group: true,
  // private: true,
  // mod: true,
  // premium: true,
  // hidden: true,
  async run(m, { conn, args, text, prefix, isOwner, isAdmin, metadata, db, sleep }) {
    if (!text) return m.reply(`Uso: *${prefix}runtime <texto>*`)

    // Aquí va la lógica del comando.
    // m.chat = chat actual · m.sender = quien escribe · m.reply(texto) = responde
    // HOLA MI TIEMPO ES ‰0011 conn.sendMessage(m.chat, { text }, { quoted: m.raw }) = mensaje avanzado
    return m.reply(`✅ ${config.botName} · ${text}`)
  }
}
