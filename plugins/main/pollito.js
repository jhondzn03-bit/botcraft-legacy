import config from '../../config.js'
import { sendButtons } from '../../lib/buttons.js'

const BAR = (value) => {
  const filled = Math.round(Math.max(0, Math.min(100, value)) / 10)
  return `${'█'.repeat(filled)}${'░'.repeat(10 - filled)}`
}

const botones = () => [
  { text: '🍎 Alimentar (10)', id: 'pollito alimentar' },
  { text: '🎮 Jugar', id: 'pollito jugar' },
  { text: '🎁 Premio diario', id: 'pollito diario' },
  { text: '⭐ Subir nivel', id: 'pollito nivel' },
  { text: '✏️ Cambiar nombre', id: 'pollito nombre' }
]

const lista = (prefix) =>
  [
    `▸ ${prefix}pollito alimentar`,
    `▸ ${prefix}pollito jugar`,
    `▸ ${prefix}pollito diario`,
    `▸ ${prefix}pollito nivel`,
    `▸ ${prefix}pollito nombre <nombre>`
  ].join('\n')

const pantalla = (user, p, prefix, aviso = '') =>
  [
    `🐣 *${config.botName} · POLLITO SIMULATOR*`,
    '',
    '╭─〔 🐥 TU POLLITO 〕',
    '│',
    `│ 🐣 Nombre: ${p.nombre}`,
    `│ ⭐ Nivel: ${p.nivel}`,
    `│ 🍎 Hambre: ${p.hambre}/100 ${BAR(p.hambre)}`,
    `│ 💖 Felicidad: ${p.felicidad}/100 ${BAR(p.felicidad)}`,
    `│ 💰 Coins: ${user.coins}`,
    '│',
    '╰──────────────',
    ...(aviso ? ['', aviso] : []),
    '',
    '👇 *Toca un botón para jugar:*'
  ].join('\n')

export default {
  name: 'pollito',
  alias: ['chicken'],
  category: 'main',
  desc: 'Cuida a tu pollito, juega y gana coins con botones',
  usage: 'pollito',
  cooldown: 0,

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
    let aviso = ''

    // MINI PANTALLA: siempre devuelve el panel con botones para seguir jugando
    const menu = async (textoAviso = aviso) => {
      const texto = pantalla(user, p, prefix, textoAviso)
      db.scheduleSave(1000)
      if (!conn) return m.reply(`${texto}\n\n${lista(prefix)}`)
      try {
        const sent = await sendButtons(conn, m.chat, {
          text: texto,
          footer: '🐣 Pollito Simulator',
          buttons: botones(),
          quoted: m.raw
        })
        if (sent) return sent
      } catch {
        /* cae a texto normal */
      }
      return m.reply(`${texto}\n\n${lista(prefix)}`)
    }

    // ALIMENTAR
    if (accion === 'alimentar') {
      if (user.coins < 10)
        return menu('❌ Necesitas 10 coins para alimentar a tu pollito.\n🎮 Juega o reclama tu premio diario para ganar coins.')
      user.coins -= 10
      p.hambre = Math.min(100, p.hambre + 25)
      p.felicidad = Math.min(100, p.felicidad + 5)
      aviso = `🍎 *¡ALIMENTASTE A ${p.nombre.toUpperCase()}!*\n💰 -10 coins · 🍎 Hambre +25`
      return menu()
    }

    // JUGAR
    if (accion === 'jugar') {
      if (p.hambre < 10)
        return menu(`🐣 ${p.nombre} tiene mucha hambre.\n🍎 Aliméntalo antes de jugar.`)
      const premio = Math.floor(Math.random() * 30) + 10
      user.coins += premio
      p.felicidad = Math.min(100, p.felicidad + 15)
      p.hambre = Math.max(0, p.hambre - 10)
      aviso = `🎮 *¡JUGASTE CON ${p.nombre.toUpperCase()}!*\n🎉 Ganaste: +${premio} coins · 💖 Felicidad +15 · 🍎 Hambre -10`
      return menu()
    }

    // DIARIO
    if (accion === 'diario') {
      const ahora = Date.now()
      const tiempo = 24 * 60 * 60 * 1000
      if (ahora - p.ultimoDiario < tiempo) {
        const restante = tiempo - (ahora - p.ultimoDiario)
        const horas = Math.floor(restante / 3600000)
        const minutos = Math.floor((restante % 3600000) / 60000)
        return menu(`⏳ Ya recogiste tu premio diario.\n⌚ Regresa en ${horas}h ${minutos}m.`)
      }
      p.ultimoDiario = ahora
      user.coins += 100
      aviso = '🎁 *¡RECOMPENSA DIARIA!*\n💰 +100 coins · ¡Vuelve mañana por otra!'
      return menu()
    }

    // SUBIR NIVEL
    if (accion === 'nivel') {
      const precio = p.nivel * 100
      if (user.coins < precio)
        return menu(`❌ Necesitas ${precio} coins para subir de nivel.`)
      user.coins -= precio
      p.nivel++
      aviso = `⭐ *¡${p.nombre.toUpperCase()} SUBIÓ DE NIVEL!*\n🐣 Nivel: ${p.nivel} · 💰 -${precio} coins`
      return menu()
    }

    // CAMBIAR NOMBRE
    if (accion === 'nombre') {
      const nombre = args.slice(1).join(' ').trim()
      if (!nombre)
        return menu(`✏️ Escribe: *${prefix}pollito nombre <nombre nuevo>*`)
      if (nombre.length > 20)
        return menu('❌ El nombre máximo es de 20 caracteres.')
      p.nombre = nombre
      aviso = `🐣 ¡Tu pollito ahora se llama *${nombre}*!`
      return menu()
    }

    // MENU PRINCIPAL
    if (accion)
      aviso = `❌ No existe la opción *${accion}*. Usa los botones o *${prefix}pollito*.`
    return menu()
  }
}
