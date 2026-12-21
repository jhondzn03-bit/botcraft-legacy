import config from '../../config.js'
import { CURRENCY, economyOf, formatCoins, parseAmount, waitTime } from '../../lib/economy.js'
import { displayName, randomInt, resolveTargetJid } from '../../lib/functions.js'
import { randomCard } from '../../lib/vs.js'

const level = (xp) => Math.floor(Math.sqrt(Math.max(0, xp) / 10)) + 1
const xpToNext = (xp) => Math.max(0, level(xp) ** 2 * 10 - xp)

export default {
  name: 'reg',
  alias: ['delreg', 'vernivel', 'darexp', 'minar', 'pesca', 'cartas', 'robar'],
  category: 'economia',
  desc: 'Registro, nivel, experiencia, minería, pesca, cartas y robar monedas',
  usage: 'reg | vernivel | minar | pesca | cartas | robar @usuario',
  cooldown: 3,
  async run(m, { command, text, args, db, metadata, isOwner, isMod }) {
    const user = economyOf(m.sender)

    if (command === 'reg') {
      if (user.registered) {
        return m.reply(`✅ Ya estás registrado, *${user.registeredName || 'jugador'}*.\nUsa *${config.prefix[0]}perfil* para ver tu ficha.`)
      }
      user.registered = true
      user.registeredName = m.pushName || m.senderNumber || 'Jugador'
      user.registeredAt = Date.now()
      db.scheduleSave(1000)
      return m.reply(
        [
          '🎉 *¡Registro completado!*',
          '',
          `👤 Nombre: *${user.registeredName}*`,
          `🪪 Número: +${m.senderNumber || m.sender.split('@')[0]}`,
          `⭐ Nivel: *${level(user.xp || 0)}*`,
          `💰 Cartera: *${formatCoins(user.coins)}* ${CURRENCY}`,
          '',
          'Ahora puedes usar la economía: *.trabajar*, *.minar*, *.pesca*, *.robar* y más.'
        ].join('\n')
      )
    }

    if (command === 'delreg') {
      if (!user.registered) return m.reply('ℹ️ No estás registrado.')
      user.registered = false
      delete user.registeredName
      db.scheduleSave(1000)
      return m.reply('🗑️ Tu registro fue eliminado. Tus monedas se conservan.')
    }

    if (command === 'vernivel') {
      const xp = Number(user.xp || 0)
      return m.reply(
        [
          `⭐ *NIVEL — ${config.botName}*`,
          '',
          `👤 @${displayName(m.sender, metadata)}`,
          `⭐ Nivel: *${level(xp)}*`,
          `✨ XP: *${xp}*`,
          `🎯 Falta para subir: *${xpToNext(xp)}* XP`,
          `💰 Cartera: *${formatCoins(user.coins)}* ${CURRENCY}`
        ].join('\n'),
        { mentions: [m.sender] }
      )
    }

    if (command === 'darexp') {
      if (!isOwner && !isMod) return m.reply('🚫 Solo el owner o un moderador puede dar experiencia.')
      const target = resolveTargetJid(m, text)
      const amount = parseAmount(args?.[args.length - 1])
      if (!target || !amount) return m.reply('⚙️ Uso: *.darexp @usuario 100*')
      const other = db.user(target)
      other.xp = Number(other.xp || 0) + amount
      db.scheduleSave(1000)
      return m.reply(`✅ Le diste *${amount}* XP a @${displayName(target, metadata)}.`, { mentions: [target] })
    }

    if (command === 'minar' || command === 'pesca') {
      const field = command === 'minar' ? 'lastMine' : 'lastFish'
      const label = command === 'minar' ? '⛏️ Minaste' : '🎣 Pescaste'
      const cooldown = 10 * 60 * 1000
      const rest = Number(user[field] || 0) + cooldown - Date.now()
      if (rest > 0) return m.reply(`⏳ Descansa *${waitTime(rest)}* antes de volver a ${command === 'minar' ? 'minar' : 'pescar'}.`)
      const gain = randomInt(15, 46)
      user[field] = Date.now()
      user.coins += gain
      db.scheduleSave(1000)
      return m.reply(`${label} y ganaste *${gain}* ${CURRENCY}.\nCartera: *${formatCoins(user.coins)}*.`)
    }

    if (command === 'cartas') {
      if (!Array.isArray(user.cards)) user.cards = []
      const [rareza, emoji, nombre] = randomCard()
      user.cards.push(nombre)
      if (user.cards.length > 30) user.cards = user.cards.slice(-30)
      db.scheduleSave(1000)
      return m.reply(
        [
          '🃏 *CARTA OBTENIDA*',
          '',
          `${emoji} *${nombre}*`,
          `✨ Rareza: *${rareza}*`,
          `📚 Colección: *${user.cards.length}* cartas`
        ].join('\n')
      )
    }

    // robar
    const target = resolveTargetJid(m, text)
    if (!target || target === m.sender) return m.reply('⚙️ Uso: *.robar @usuario*')
    const cooldown = 30 * 60 * 1000
    const rest = Number(user.lastRob || 0) + cooldown - Date.now()
    if (rest > 0) return m.reply(`⏳ Espera *${waitTime(rest)}* para volver a robar.`)
    const other = economyOf(target)
    user.lastRob = Date.now()
    if (randomInt(0, 2) === 0 && other.coins > 0) {
      const amount = Math.min(randomInt(10, 61), other.coins)
      other.coins -= amount
      user.coins += amount
      db.scheduleSave(1000)
      return m.reply(
        `🦹 Le robaste *${amount}* ${CURRENCY} a @${displayName(target, metadata)}.\nCartera: *${formatCoins(user.coins)}*.`,
        { mentions: [target] }
      )
    }
    const loss = Math.min(15, user.coins)
    user.coins -= loss
    db.scheduleSave(1000)
    return m.reply(
      `🚔 Te atraparon intentando robar a @${displayName(target, metadata)} y perdiste *${loss}* ${CURRENCY}.`,
      { mentions: [target] }
    )
  }
}
