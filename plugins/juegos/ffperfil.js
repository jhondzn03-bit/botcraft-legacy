import { displayName } from '../../lib/functions.js'
import { ffOf } from '../../lib/vs.js'

export default {
  name: 'perfilff',
  alias: ['estadisticasff', 'likesff', 'verlikes', 'vistasff'],
  category: 'juegos',
  desc: 'Muestra tu perfil de Free Fire, estadísticas, likes y vistas',
  usage: 'perfilff [@usuario] | likesff @usuario | verlikes | vistasff',
  cooldown: 3,
  async run(m, { command, conn, metadata, db }) {
    const target = m.mentionedJid?.[0] || m.quoted?.sender || m.sender
    const user = db.user(target)
    const ff = ffOf(user)
    const name = displayName(target, metadata)

    if (command === 'vistasff') {
      ff.vistas += 1
      db.scheduleSave(1000)
      return m.reply(`👀 Perfil de *${name}* visto *${ff.vistas}* ${ff.vistas === 1 ? 'vez' : 'veces'}.`)
    }

    if (command === 'likesff') {
      const liker = String(m.senderNumber || m.sender)
      if (ff.likedBy.includes(liker)) return m.reply(`💛 Ya le diste like a *${name}*.`)
      ff.likedBy.push(liker)
      ff.likes += 1
      db.scheduleSave(1000)
      return m.reply(`💛 Le diste like a *${name}*. Likes: *${ff.likes}*.`)
    }

    if (command === 'verlikes') {
      return m.reply(
        [`💛 *LIKES — ${name}*`, '', `Total: *${ff.likes}*`, `Personas: *${ff.likedBy.length}*`].join('\n')
      )
    }

    const winrate = ff.partidas ? Math.round((ff.ganadas / ff.partidas) * 100) : 0
    const lines = [
      '╭─ ୨୧ 𝐏𝐞𝐫𝐟𝐢𝐥 𝐅𝐅 ‹𝟹  ─ ─ ╮',
      `│˚.👤 Jugador: *${name}*`,
      `│˚.🎮 Partidas: *${ff.partidas}*`,
      `│˚.🏆 Ganadas: *${ff.ganadas}*`,
      `│˚.📊 Winrate: *${winrate}%*`,
      `│˚.💛 Likes: *${ff.likes}*`,
      `│˚.👀 Vistas: *${ff.vistas}*`,
      '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯'
    ]
    return conn.sendMessage(m.chat, { text: lines.join('\n'), mentions: [target] }, { quoted: m.raw })
  }
}
