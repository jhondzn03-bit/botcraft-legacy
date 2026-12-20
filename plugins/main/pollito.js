import config from '../../config.js'

export default {
  name: 'pollito',
  alias: ['chicken'],
  category: 'main',
  desc: 'Cuida a tu pollito, juega y gana coins',
  usage: 'pollito',
  cooldown: 3,

  async run(m, { conn, args, prefix, db }) {
    const user = db.data.users[m.sender]

    user.coins ??= 0
    user.pollito ??= {
      nivel: 1,
      hambre: 50,
      felicidad: 50,
      nombre: 'Pollito',
      ultimoDiario: 0
    }

    const p = user.pollito
    const accion = args[0]?.toLowerCase()

    if (accion === 'alimentar') {
      if (user.coins < 10)
        return m.reply('❌ Necesitas 10 coins para alimentar a tu pollito.')

      user.coins -= 10
      p.hambre = Math.min(100, p.hambre + 25)

      return m.reply('🍎 Alimentaste a tu pollito.\n\n🐣 ¡Está muy feliz!\n💰 -10 coins')
    }

    if (accion === 'jugar') {
      const premio = Math.floor(Math.random() * 30) + 10

      p.felicidad = Math.min(100, p.felicidad + 15)
      user.coins += premio

      return m.reply(
        `🎮 ¡Jugaste con tu pollito!\n\n🐣 Se divirtió mucho.\n💰 Ganaste ${premio} coins.`
      )
    }

    if (accion === 'diario') {
      const ahora = Date.now()
      const tiempo = 24 * 60 * 60 * 1000

      if (ahora - p.ultimoDiario < tiempo)
        return m.reply('⏳ Ya recogiste tu recompensa diaria. Vuelve mañana.')

      p.ultimoDiario = ahora
      user.coins += 100

      return m.reply('🎁 ¡Recompensa diaria!\n\n💰 +100 coins\n🐣 Cuida a tu pollito.')
    }

    if (accion === 'nivel') {
      p.nivel++
      return m.reply(`🐣 ¡Tu pollito subió de nivel!\n\n⭐ Nivel ${p.nivel}`)
    }

    const botones = [
      {
        buttonId: `${prefix}pollito alimentar`,
        buttonText: { displayText: '🍎 Alimentar' },
        type: 1
      },
      {
        buttonId: `${prefix}pollito jugar`,
        buttonText: { displayText: '🎮 Jugar' },
        type: 1
      },
      {
        buttonId: `${prefix}pollito diario`,
        buttonText: { displayText: '🎁 Diario' },
        type: 1
      }
    ]

    return conn.sendMessage(m.chat, {
      text: `🐣 *${config.botName} · MI POLLITO*

╭─〔 🐥 ESTADÍSTICAS 〕
│ 🐣 Nombre: ${p.nombre}
│ ⭐ Nivel: ${p.nivel}
│ 🍎 Hambre: ${p.hambre}/100
│ 💖 Felicidad: ${p.felicidad}/100
│ 💰 Coins: ${user.coins}
╰──────────────

¡Cuida a tu pollito y gana monedas jugando!`,
      footer: '🐣 Pollito Simulator',
      buttons,
      headerType: 1
    }, { quoted: m.raw })
  }
}
