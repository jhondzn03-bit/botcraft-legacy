import config from '../../config.js'
import { sendButtons } from '../../lib/buttons.js'

export default {
  name: 'pollito',
  alias: ['chicken'],
  category: 'main',
  desc: 'Cuida a tu pollito, juega y gana coins',
  usage: 'pollito',
  cooldown: 3,

  async run(m, { conn, args, prefix, db }) {
    // BASE DE DATOS SEGURA
    db.data ??= {}
    db.data.users ??= {}
    db.data.users[m.sender] ??= {}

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
    const accion = (args[0] || '').toLowerCase()

    // FUNCION PARA MOSTRAR EL MENU
    const menu = async () => {
      const texto = `🐣 *${config.botName} · POLLITO SIMULATOR*

╭─〔 🐥 TU POLLITO 〕
│
│ 🐣 Nombre: ${p.nombre}
│ ⭐ Nivel: ${p.nivel}
│ 🍎 Hambre: ${p.hambre}/100
│ 💖 Felicidad: ${p.felicidad}/100
│ 💰 Coins: ${user.coins}
│
╰──────────────

🌱 ¡Cuida a tu pollito!
🎮 Juega para ganar coins.
🍎 Aliméntalo para que no tenga hambre.
🎁 Reclama tu premio diario.

👇 *Selecciona una opción:*`

      const botones = [
        { text: '🍎 Alimentar', id: 'pollito alimentar' },
        { text: '🎮 Jugar', id: 'pollito jugar' },
        { text: '🎁 Premio diario', id: 'pollito diario' },
        { text: '⭐ Subir nivel', id: 'pollito nivel' },
        { text: '✏️ Cambiar nombre', id: 'pollito nombre' }
      ]

      const lista = [
        `▸ ${prefix}pollito alimentar`,
        `▸ ${prefix}pollito jugar`,
        `▸ ${prefix}pollito diario`,
        `▸ ${prefix}pollito nivel`,
        `▸ ${prefix}pollito nombre <nombre>`
      ].join('\n')

      if (!conn) return m.reply(`${texto}\n\n${lista}`)

      try {
        const sent = await sendButtons(conn, m.chat, {
          text: `${texto}\n\n${lista}`,
          footer: '🐣 Pollito Simulator',
          buttons: botones,
          quoted: m.raw
        })
        if (sent) return sent
      } catch {
        /* cae a texto normal */
      }
      return m.reply(`${texto}\n\n${lista}`)
    }

    // ALIMENTAR
    if (accion === 'alimentar') {
      if (user.coins < 10)
        return m.reply('❌ Necesitas 10 coins para alimentar a tu pollito.')

      user.coins -= 10
      p.hambre = Math.min(100, p.hambre + 25)
      p.felicidad = Math.min(100, p.felicidad + 5)

      return m.reply(`🍎 *¡ALIMENTASTE A TU POLLITO!*

🐣 ${p.nombre} está comiendo feliz.

🍎 Hambre: ${p.hambre}/100
💖 Felicidad: ${p.felicidad}/100

💰 -10 coins

Usa ${prefix}pollito para volver al menú.`)
    }

    // JUGAR
    if (accion === 'jugar') {
      if (p.hambre < 10)
        return m.reply('🐣 Tu pollito tiene mucha hambre.\n🍎 Aliméntalo antes de jugar.')

      const premio = Math.floor(Math.random() * 30) + 10

      user.coins += premio
      p.felicidad = Math.min(100, p.felicidad + 15)
      p.hambre = Math.max(0, p.hambre - 10)

      return m.reply(`🎮 *¡JUGASTE CON TU POLLITO!*

🐣 ${p.nombre} se divirtió muchísimo.

💖 Felicidad: ${p.felicidad}/100
🍎 Hambre: ${p.hambre}/100

🎉 Ganaste: +${premio} coins`)
    }

    // DIARIO
    if (accion === 'diario') {
      const ahora = Date.now()
      const tiempo = 24 * 60 * 60 * 1000

      if (ahora - p.ultimoDiario < tiempo) {
        const restante = tiempo - (ahora - p.ultimoDiario)
        const horas = Math.floor(restante / 3600000)
        const minutos = Math.floor((restante % 3600000) / 60000)

        return m.reply(`⏳ Ya recogiste tu premio diario.

⌚ Regresa en ${horas}h ${minutos}m.`)
      }

      p.ultimoDiario = ahora
      user.coins += 100

      return m.reply(`🎁 *¡RECOMPENSA DIARIA!*

🐣 Tu pollito te regaló monedas.

💰 +100 coins

¡Vuelve mañana por otra recompensa!`)
    }

    // SUBIR NIVEL
    if (accion === 'nivel') {
      const precio = p.nivel * 100

      if (user.coins < precio)
        return m.reply(`❌ Necesitas ${precio} coins para subir de nivel.`)

      user.coins -= precio
      p.nivel++

      return m.reply(`⭐ *¡TU POLLITO SUBIÓ DE NIVEL!*

🐣 Nivel: ${p.nivel}
💰 Gastaste: ${precio} coins

¡Tu pollito está creciendo!`)
    }

    // CAMBIAR NOMBRE
    if (accion === 'nombre') {
      const nombre = args.slice(1).join(' ').trim()

      if (!nombre)
        return m.reply(`✏️ Uso: ${prefix}pollito nombre <nombre nuevo>`)

      if (nombre.length > 20)
        return m.reply('❌ El nombre máximo es de 20 caracteres.')

      p.nombre = nombre

      return m.reply(`🐣 ¡Tu pollito ahora se llama *${nombre}*!`)
    }

    // MENU
    return menu()
  }
}
