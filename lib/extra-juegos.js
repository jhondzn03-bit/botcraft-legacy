/**
 * Juegos extra: iqtest, love, slot, sorpresa, futbol, bomba, batallas,
 * scrim/freefire, pokemon y michi.
 */
import config from '../config.js'
import db from './database.js'
import { CURRENCY, formatCoins, parseAmount, waitTime } from './economy.js'
import {
  displayName,
  getBuffer,
  mentionJid,
  pickRandom,
  randomInt,
  resolveTargetJid
} from './functions.js'

const POKEMONS = [
  { name: 'Pikachu', emoji: '⚡', price: 300 },
  { name: 'Bulbasaur', emoji: '🌿', price: 250 },
  { name: 'Charmander', emoji: '🔥', price: 250 },
  { name: 'Squirtle', emoji: '💧', price: 250 },
  { name: 'Snorlax', emoji: '😴', price: 400 },
  { name: 'Eevee', emoji: '🦊', price: 300 },
  { name: 'Gengar', emoji: '👻', price: 450 },
  { name: 'Magikarp', emoji: '🐟', price: 100 },
  { name: 'Lapras', emoji: '🌊', price: 500 },
  { name: 'Dragonite', emoji: '🐉', price: 800 }
]

const pokemonsOf = (user) => {
  if (!Array.isArray(user.pokemons)) user.pokemons = []
  return user.pokemons
}

const battle = (m, ctx, size, title) => {
  const { metadata, text } = ctx
  const participants = (metadata?.participants || []).map((p) => p.id).filter(Boolean)
  if (!m.isGroup || participants.length < 2) return m.reply('⚔️ Este juego necesita un grupo con al menos 2 miembros.')
  const target = resolveTargetJid(m, text)
  let pool = participants
  let teamA = []
  let teamB = []
  if (size === 1) {
    teamA = [m.sender]
    teamB = [target && target !== m.sender ? target : pickRandom(participants.filter((p) => p !== m.sender) || participants)]
  } else {
    const shuffled = [...participants].sort(() => Math.random() - 0.5)
    teamA = shuffled.slice(0, Math.min(size, Math.floor(shuffled.length / 2) || 1))
    teamB = shuffled.slice(teamA.length, teamA.length + size)
    if (!teamB.length) teamB = [m.sender]
  }
  const scoreA = randomInt(1, size * 3 + 2)
  const scoreB = randomInt(1, size * 3 + 2) === scoreA ? scoreA + 1 : randomInt(1, size * 3 + 2)
  const winner = scoreA > scoreB ? teamA : teamB
  const mentions = [...new Set([...teamA, ...teamB].map((jid) => mentionJid(jid, metadata)))]
  const name = (jid) => `@${String(mentionJid(jid, metadata)).split('@')[0]}`
  return m.reply(
    [
      `${title}`,
      '',
      `🔴 Equipo A: ${teamA.map(name).join(', ')} — *${scoreA}*`,
      `🔵 Equipo B: ${teamB.map(name).join(', ')} — *${scoreB}*`,
      '',
      `🏆 Ganador: ${winner.map(name).join(', ')}`
    ].join('\n'),
    { mentions }
  )
}

export const extraJuegos = async (command, m, ctx = {}) => {
  const { text = '', args = [], metadata, user, conn, prefix = '.' } = ctx

  if (command === 'iqtest') {
    const target = resolveTargetJid(m, text) || m.sender
    const mention = mentionJid(target, metadata)
    return m.reply(`🧠 @${String(mention).split('@')[0]} tiene un IQ de *${randomInt(70, 161)}*.`, {
      mentions: [mention]
    })
  }

  if (command === 'love') {
    const target = resolveTargetJid(m, text)
    if (!target || target === m.sender) return m.reply(`💘 Uso: *${prefix}love @usuario*`)
    const a = mentionJid(m.sender, metadata)
    const b = mentionJid(target, metadata)
    return m.reply(
      `💘 @${String(a).split('@')[0]} + @${String(b).split('@')[0]} = *${randomInt(10, 101)}%* de amor ❤️`,
      { mentions: [a, b] }
    )
  }

  if (command === 'slot') {
    const bet = parseAmount(String(text || '').trim() || args[0] || '')
    const amount = bet && bet <= Number(user.coins || 0) ? bet : 0
    if (amount) user.coins = Number(user.coins || 0) - amount
    const symbols = ['🍋', '🍒', '⭐', '💎', '🐦‍⬛', '🎰']
    const roll = [pickRandom(symbols), pickRandom(symbols), pickRandom(symbols)]
    let win = 0
    if (roll[0] === roll[1] && roll[1] === roll[2]) win = (amount || 50) * 5
    else if (roll[0] === roll[1] || roll[1] === roll[2] || roll[0] === roll[2]) win = (amount || 50) * 2
    if (win) user.coins = Number(user.coins || 0) + win
    db.scheduleSave(800)
    return m.reply(
      [
        '🎰 *TRAGAMONEDAS*',
        '',
        `[ ${roll.join(' | ')} ]`,
        '',
        win ? `🎉 ¡Ganaste *${win}* ${CURRENCY}!` : '💔 No ganaste nada esta vez.',
        `💰 Cartera: *${formatCoins(user.coins)}* ${CURRENCY}`
      ].join('\n')
    )
  }

  if (command === 'sorpresa') {
    const roll = randomInt(1, 5)
    if (roll === 1) {
      const gain = randomInt(50, 200)
      user.coins = Number(user.coins || 0) + gain
      db.scheduleSave(800)
      return m.reply(`🎁 ¡Sorpresa! Ganaste *${gain}* ${CURRENCY}.`)
    }
    if (roll === 2) {
      user.xp = Number(user.xp || 0) + 50
      db.scheduleSave(800)
      return m.reply('🎁 ¡Sorpresa! Ganaste *50* XP.')
    }
    if (roll === 3) {
      const pokeball = randomInt(1, 3)
      user.pokeballs = Number(user.pokeballs || 0) + pokeball
      db.scheduleSave(800)
      return m.reply(`🎁 ¡Sorpresa! Ganaste *${pokeball}* pokeball(s).`)
    }
    return m.reply(pickRandom(['🎁 La caja estaba vacía… ¡suerte para la próxima!', '🎁 Encontraste una calcomanía de Cuervo Géminis.']))
  }

  if (command === 'futbol') {
    const teams = String(text || '').split(/\s+(?:vs|contra|-)\s+/i).map((item) => item.trim()).filter(Boolean)
    if (teams.length < 2) return m.reply(`⚽ Uso: *${prefix}futbol EquipoA vs EquipoB*`)
    return m.reply(`⚽ *${teams[0]}* ${randomInt(0, 6)} - ${randomInt(0, 6)} *${teams[1]}*\n\n🏟️ Final del partido en Cuervo Géminis.`)
  }

  if (command === 'bomba') {
    if (!m.isGroup) return m.reply('💣 Solo en grupos.')
    const participants = (metadata?.participants || []).map((p) => p.id).filter(Boolean)
    if (!participants.length) return m.reply('💣 No encontré miembros en el grupo.')
    const victim = pickRandom(participants)
    const mention = mentionJid(victim, metadata)
    return m.reply(`💣 ¡La bomba explotó! @${String(mention).split('@')[0]} fue el elegido.`, { mentions: [mention] })
  }

  if (command === 'cuadrilatero' || command === 'suitpvp') return battle(m, ctx, 1, '🥊 *COMBATE 1 VS 1*')
  if (command === 'clk' || command === 'vv2') return battle(m, ctx, 1, '⚔️ *DUELO*')
  if (['clk6vs6', 'infinito6vs6', 'interna6vs6', 'vv2-6'].includes(command)) return battle(m, ctx, 6, '⚔️ *BATALLA 6 VS 6*')
  if (['infinito', 'interna'].includes(command)) return battle(m, ctx, 3, '⚔️ *BATALLA*')

  if (command === 'freefire' || command === 'scrim') {
    const target = resolveTargetJid(m, text) || m.sender
    const mention = mentionJid(target, metadata)
    const name = `@${String(mention).split('@')[0]}`
    if (command === 'freefire') {
      return m.reply(
        [
          '🔫 *FREE FIRE — RESULTADO*',
          '',
          `👤 Jugador: ${name}`,
          `🏆 Posición: *#${randomInt(1, 51)}*`,
          `💥 Kills: *${randomInt(0, 15)}*`,
          `🎯 Precisión: *${randomInt(20, 100)}%*`,
          `💰 Daño: *${randomInt(200, 2500)}*`
        ].join('\n'),
        { mentions: [mention] }
      )
    }
    const code = `${randomInt(100000, 999999)}`
    return m.reply(
      [
        `🎮 *SCRIM CUSTOM*`,
        '',
        `🆔 Sala: *${code}*`,
        `🔑 Contraseña: *${randomInt(1000, 9999)}*`,
        `👥 Modo: ${pickRandom(['1v1', '2v2', '4v4', '6v6'])}`,
        `👤 Organiza: ${name}`,
        '',
        '> Únete antes de que empiece la partida.'
      ].join('\n'),
      { mentions: [mention] }
    )
  }

  if (command === 'poketienda') {
    return m.reply(
      [
        '🏪 *POKETIENDA* — Cuervo Géminis',
        '',
        '🔴 Pokeball — 200 🪙 (usa *.buy pokeball*)',
        ...POKEMONS.map((p) => `${p.emoji} ${p.name} — ${p.price} 🪙`),
        '',
        `Explora con *${prefix}explorar* para atrapar pokemon usando pokeballs.`
      ].join('\n')
    )
  }

  if (command === 'pokebolsa') {
    return m.reply(
      [
        '🎒 *POKEBOLSA*',
        '',
        `🔴 Pokeballs: *${Number(user.pokeballs || 0)}*`,
        `🐾 Pokemon: *${pokemonsOf(user).length}*`,
        ...pokemonsOf(user).slice(0, 6).map((p) => `${p.emoji} ${p.name} · nivel ${p.level || 1}`)
      ].join('\n')
    )
  }

  if (command === 'pokemon') {
    const list = pokemonsOf(user)
    if (!list.length) return m.reply(`🐾 No tienes pokemon. Explora con *${prefix}explorar*.`)
    return m.reply(
      [`🐾 *TUS POKEMON*`, '', ...list.map((p, i) => `${i + 1}. ${p.emoji} *${p.name}* · nivel *${p.level || 1}* · amistad *${p.friendship ?? 50}*`)].join('\n')
    )
  }

  if (command === 'explorar' || command === 'pescar' || command === 'miner') {
    const cooldown = 5 * 60 * 1000
    const field = `last_${command}`
    const rest = Number(user[field] || 0) + cooldown - Date.now()
    if (rest > 0) return m.reply(`⏳ Espera *${waitTime(rest)}* para volver a usar *${prefix}${command}*.`)
    user[field] = Date.now()
    if (command === 'miner') {
      const gain = randomInt(20, 70)
      user.coins = Number(user.coins || 0) + gain
      if (randomInt(1, 5) === 1) user.pokeballs = Number(user.pokeballs || 0) + 1
      db.scheduleSave(800)
      return m.reply(`⛏️ Minaste y ganaste *${gain}* ${CURRENCY}.`)
    }
    const chance = command === 'pescar' ? 55 : 65
    if (randomInt(1, 101) > chance) {
      db.scheduleSave(800)
      return m.reply(command === 'pescar' ? '🎣 No picó nada esta vez.' : '🌿 No encontraste ningún pokemon.')
    }
    const wild = pickRandom(POKEMONS)
    if (Number(user.pokeballs || 0) < 1) {
      db.scheduleSave(800)
      return m.reply(`✨ Apareció ${wild.emoji} *${wild.name}*, pero no tienes pokeballs. Compra una con *${prefix}buy pokeball* (200 🪙).`)
    }
    user.pokeballs -= 1
    const caught = randomInt(1, 101) <= 75
    if (caught) {
      pokemonsOf(user).push({ name: wild.name, emoji: wild.emoji, level: 1, friendship: 50 })
      db.scheduleSave(800)
      return m.reply(`🔴 Lanzaste una pokeball… ¡Atrapaste a ${wild.emoji} *${wild.name}*!`)
    }
    db.scheduleSave(800)
    return m.reply(`💨 Lanzaste una pokeball, pero ${wild.emoji} *${wild.name}* escapó.`)
  }

  if (command === 'alimentar') {
    const list = pokemonsOf(user)
    if (!list.length) return m.reply('🐾 No tienes pokemon para alimentar.')
    const pokemon = list[0]
    pokemon.friendship = Math.min(100, Number(pokemon.friendship ?? 50) + 10)
    db.scheduleSave(800)
    return m.reply(`🍎 Alimentaste a ${pokemon.emoji} *${pokemon.name}*. Amistad: *${pokemon.friendship}/100*.`)
  }

  if (command === 'evolucionar') {
    const list = pokemonsOf(user)
    if (!list.length) return m.reply('🐾 No tienes pokemon para evolucionar.')
    const pokemon = list[0]
    if ((pokemon.level || 1) < 3) {
      return m.reply(`✨ ${pokemon.emoji} *${pokemon.name}* necesita nivel 3 para evolucionar (nivel actual: ${pokemon.level || 1}).`)
    }
    pokemon.name = `${pokemon.name} ✨`
    pokemon.level = (pokemon.level || 1) + 1
    db.scheduleSave(800)
    return m.reply(`🌟 ¡${pokemon.emoji} *${pokemon.name}* evolucionó! Ahora es nivel *${pokemon.level}*.`)
  }

  if (command === 'liberar' || command === 'venderpoke') {
    const list = pokemonsOf(user)
    if (!list.length) return m.reply('🐾 No tienes pokemon.')
    const pokemon = list.shift()
    if (command === 'venderpoke') {
      const price = randomInt(80, 250)
      user.coins = Number(user.coins || 0) + price
      db.scheduleSave(800)
      return m.reply(`💰 Vendiste a ${pokemon.emoji} *${pokemon.name}* por *${price}* ${CURRENCY}.`)
    }
    db.scheduleSave(800)
    return m.reply(`🕊️ Liberaste a ${pokemon.emoji} *${pokemon.name}*. Volverá a ser libre en Cuervo Géminis.`)
  }

  if (command === 'transf') {
    const list = pokemonsOf(user)
    const target = resolveTargetJid(m, text)
    if (!list.length || !target || target === m.sender) return m.reply(`⚙️ Uso: *${prefix}transf @usuario* (debes tener un pokemon)`)
    const pokemon = list.shift()
    db.user(target).pokemons = [...(db.user(target).pokemons || []), pokemon]
    db.scheduleSave(800)
    return m.reply(`🔄 Transferiste a ${pokemon.emoji} *${pokemon.name}* a ${displayName(target, metadata)}.`, { mentions: [target] })
  }

  if (command === 'pokebatalla') {
    const list = pokemonsOf(user)
    if (!list.length) return m.reply('🐾 No tienes pokemon para batallar. Explora primero con *.explorar*.')
    const pokemon = list[0]
    const win = randomInt(1, 101) <= 60
    if (win) {
      const gain = randomInt(40, 160)
      user.coins = Number(user.coins || 0) + gain
      user.xp = Number(user.xp || 0) + 25
      pokemon.level = Math.min(100, (pokemon.level || 1) + 1)
      db.scheduleSave(800)
      return m.reply(`⚔️ ${pokemon.emoji} *${pokemon.name}* ganó la batalla.\n💰 +${gain} ${CURRENCY}\n⭐ +25 XP\n📈 Nivel: *${pokemon.level}*`)
    }
    db.scheduleSave(800)
    return m.reply(`💥 ${pokemon.emoji} *${pokemon.name}* perdió la batalla. ¡Entrena y vuelve a intentarlo!`)
  }

  if (command === 'equipo') {
    const list = pokemonsOf(user).slice(0, 6)
    if (!list.length) return m.reply('🐾 Tu equipo está vacío. Atrapa pokemon con *.explorar*.')
    return m.reply(
      [`👥 *TU EQUIPO POKEMON*`, '', ...list.map((p) => `${p.emoji} *${p.name}* · nivel ${p.level || 1}`)].join('\n')
    )
  }

  if (command === 'advnro') {
    const roll = randomInt(1, 4)
    if (roll === 1) {
      const gain = randomInt(30, 120)
      user.coins = Number(user.coins || 0) + gain
      db.scheduleSave(800)
      return m.reply(`🗺️ Aventura completada. Ganaste *${gain}* ${CURRENCY}.`)
    }
    if (roll === 2) return m.reply('🗺️ Exploraste una cueva y encontraste un mapa del tesoro… pero estaba en blanco.')
    if (roll === 3) return m.reply('🌊 Cruzaste el arrecife y llegaste a una isla misteriosa. Aventura completada.')
    return m.reply('🦀 Un cangrejo te retó a un duelo de chistes y perdiste. Mejor suerte la próxima.')
  }

  if (command === 'michi') {
    const buffer = await getBuffer('https://cataas.com/cat?width=700', { timeout: 20000, maxMb: 8 })
    return conn.sendMessage(m.chat, { image: buffer, caption: `🐱 *Michi aleatorio*\n— ${config.botName}` }, { quoted: m.raw })
  }

  if (command === 'discord') {
    return m.reply(
      [
        `💬 *COMUNIDAD DE ${config.botName}*`,
        '',
        config.menu?.groupUrl ? `👥 Grupo: ${config.menu.groupUrl}` : '',
        config.menu?.channelUrl ? `📢 Canal: ${config.menu.channelUrl}` : '',
        '💻 GitHub: https://github.com/jhondzn03-bit/botcraft-legacy'
      ]
        .filter(Boolean)
        .join('\n')
    )
  }

  return m.reply(`⚠️ Comando *${command}* no reconocido.`)
}
