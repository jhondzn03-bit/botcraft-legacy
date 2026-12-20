import config from '../../config.js'

export default {
  name: 'pollito',
  alias: ['chicken'],
  category: 'main',
  desc: 'Cuida a tu pollito, juega y gana coins',
  usage: 'pollito',
  cooldown: 3,

  async run(m, { conn, args, prefix, db }) {
    // Inicializar datos
    db.data ??= {}
    db.data.users ??= {}
    db.data.users[m.sender] ??= {}

    const user = db.data.users[m.sender]

    user.coins ??= 0

    user.pollito ??= {
      nombre: 'Pollito',
      nivel: 1,
      hambre: 50,
      felicidad: 50,
      ultimoDiario: 0
    }

    const p = user.pollito
    const accion = args[0]?.toLowerCase()

    // ALIMENTAR
    if (accion === 'alimentar') {
      if (user.coins < 10)
        return m.reply('❌ Necesitas 10 coins para alimentar a tu pollito.')

      user.coins -= 10
      p.hambre = Math.min(100, p.hambre + 25)
      p.felicidad = Math.min(100, p.felicidad + 5)

      return m.reply(
        `🍎 *¡POLLITO ALIMENTADO!*

🐣 ${p.nombre} está comiendo.
🍎 Hambre: ${p.hambre}/100
💖 Felicidad: ${p.felicidad}/100

💰 -10 coins`
      )
    }

    // JUGAR
    if (accion === 'jugar') {
      if (p.hambre < 10)
        return m.reply('🐣 Tu pollito tiene hambre.\n🍎 Aliméntalo antes de jugar.')

      const premio = Math.floor(Math.random() * 30) + 10

      user.coins += premio
      p.felicidad = Math.min(100, p.felicidad + 15)
      p.hambre = Math.max(0, p.hambre - 10)

      return m.reply(
        `🎮 *¡JUGASTE CON TU POLLITO!*

🐣 ${p.nombre} se divirtió.
💖 Felicidad: ${p.felicidad}/100
🍎 Hambre: ${p.hambre}/100

🎉 Ganaste ${premio} coins`
      )
    }

    // DIARIO
    if (accion === 'diario') {
      const ahora = Date.now()
      const espera = 86400000

      if (ahora - p.ultimoDiario < espera) {
        const restante = espera - (ahora - p.ultimoDiario)
        const horas = Math.floor(restante / 3600000)
        const minutos = Math.floor((restante % 3600000) / 60000)

        return m.reply(
          `⏳ Ya reclamaste tu premio diario.\n\n⌚ Vuelve en ${horas}h ${minutos}m.`
        )
      }

      p.ultimoDiario = ahora
      user.coins += 100

      return m.reply(
        `🎁 *¡RECOMPENSA DIARIA!*

🐣 ${p.nombre} te regaló monedas.

💰 +100 coins

¡Vuelve mañana!`
      )
    }

    // SUBIR NIVEL
    if (accion === 'nivel') {
      const precio = p.nivel * 100

      if (user.coins < precio)
        return m.reply(`❌ Necesitas ${precio} coins para subir de nivel.`)

      user.coins -= precio
      p.nivel++

      return m.reply(
        `⭐ *¡SUBISTE DE NIVEL!*

🐣 ${p.nombre}
⭐ Nivel: ${p.nivel}
💰 -${precio} coins`
      )
    }

    // CAMBIAR NOMBRE
    if (accion === 'nombre') {
      const nombre = args.slice(1).join(' ').trim()

      if (!nombre)
        return m.reply(`Uso: ${prefix}pollito nombre <nombre>`)

      if (nombre.length > 20)
        return m.reply('❌ Máximo 20 caracteres.')

      p.nombre = nombre

      return m.reply(`🐣 ¡Tu pollito ahora se llama ${nombre}!`)
    }

    // MENÚ INTERACTIVO
    const buttons = [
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

    const texto = `🐣 *${config.botName}*
🥚 *POLLITO SIMULATOR*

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

    // Enviar botones
    try {
      return await conn.sendMessage(m.chat, {
        text: texto,
        footer: '🐣 Pollito Simulator',
        buttons: buttons,
        headerType: 1
      }, { quoted: m.raw })
    } catch (e) {
      // Si WhatsApp no admite botones, enviar menú alternativo
      return m.reply(
        texto +
        `

1️⃣ ${prefix}pollito alimentar
2️⃣ ${prefix}pollito jugar
3️⃣ ${prefix}pollito diario
4️⃣ ${prefix}pollito nivel
5️⃣ ${prefix}pollito nombre <nombre>`
      )
    }
  }
}
