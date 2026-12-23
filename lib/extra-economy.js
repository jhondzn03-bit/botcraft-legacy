/**
 * Comandos extra de economía: tienda, inventario, mascotas, aventuras,
 * dungeon, gacha, apuestas, recompensas mensuales/semanales y transferencias.
 */
import config from '../config.js'
import db from './database.js'
import { CURRENCY, formatCoins, parseAmount, waitTime } from './economy.js'
import { displayName, randomInt, resolveTargetJid } from './functions.js'

export const ITEMS = {
  espada: { name: 'Espada de coral', price: 300, emoji: '🗡️' },
  escudo: { name: 'Escudo de concha', price: 250, emoji: '🛡️' },
  pocion: { name: 'Poción de Kelp', price: 80, emoji: '🧪' },
  comida: { name: 'Hamburguesa Krusty', price: 40, emoji: '🍔' },
  mascota: { name: 'Caracol Gary', price: 600, emoji: '🐌' },
  linterna: { name: 'Linterna', price: 120, emoji: '🔦' },
  caña: { name: 'Caña de pescar', price: 150, emoji: '🎣' },
  pico: { name: 'Pico', price: 150, emoji: '⛏️' },
  pokeball: { name: 'Pokeball', price: 200, emoji: '🔴' }
}

const PETS = {
  gary: { name: 'Gary', emoji: '🐌', price: 600 },
  plankton: { name: 'Plankton', emoji: '🦠', price: 400 },
  medusa: { name: 'Medusa', emoji: '🪼', price: 500 }
}

const inventoryOf = (user) => {
  if (!user.inventory || typeof user.inventory !== 'object') user.inventory = {}
  return user.inventory
}

const addItem = (user, id, qty = 1) => {
  const inv = inventoryOf(user)
  inv[id] = Number(inv[id] || 0) + qty
}

const targetAndAmount = (m, text, args) => {
  const target = resolveTargetJid(m, text)
  const amountText = args?.length > 1 ? args[args.length - 1] : args?.[0]
  const amount = parseAmount(amountText || '')
  return { target, amount }
}

export const extraEconomy = async (command, m, ctx = {}) => {
  const { text = '', args = [], metadata, isOwner, isMod, user, prefix = '.' } = ctx

  if (['addcookies', 'addxp'].includes(command)) {
    if (!isOwner && !isMod) return m.reply('🚫 Solo el owner o un moderador puede usar este comando.')
    const { target, amount } = targetAndAmount(m, text, args)
    if (!target || !amount) return m.reply(`⚙️ Uso: *${prefix}${command} @usuario 100*`)
    const other = db.user(target)
    if (command === 'addcookies') other.coins = Number(other.coins || 0) + amount
    else other.xp = Number(other.xp || 0) + amount
    db.scheduleSave(800)
    return m.reply(
      `✅ Le diste *${amount}* ${command === 'addcookies' ? CURRENCY : 'XP'} a ${displayName(target, metadata)}.`,
      { mentions: [target] }
    )
  }

  if (['transfer', 'tf', 'paycookies', 'payxp'].includes(command)) {
    const { target, amount } = targetAndAmount(m, text, args)
    if (!target || target === m.sender || !amount) {
      return m.reply(`⚙️ Uso: *${prefix}${command} @usuario 100*`)
    }
    const other = db.user(target)
    const isXp = command === 'payxp'
    const field = isXp ? 'xp' : 'coins'
    const balance = Number(user[field] || 0)
    if (balance < amount) {
      return m.reply(`⚠️ No tienes suficiente ${isXp ? 'XP' : 'dinero'}. Tienes *${formatCoins(balance)}*.`)
    }
    user[field] = balance - amount
    other[field] = Number(other[field] || 0) + amount
    db.scheduleSave(800)
    return m.reply(
      `✅ Le enviaste *${amount}* ${isXp ? 'XP' : CURRENCY} a ${displayName(target, metadata)}.`,
      { mentions: [target] }
    )
  }

  if (command === 'buy' || command === 'buyall') {
    const id = String(text || '').trim().toLowerCase().split(/\s+/)[0]
    const item = ITEMS[id] || PETS[id]
    if (!item) {
      return m.reply(
        [
          `🛒 *TIENDA* — ${config.botName}`,
          '',
          ...Object.entries(ITEMS).map(([key, value]) => `${value.emoji} *${key}* — ${value.price} ${CURRENCY}`),
          '',
          `Usa *${prefix}buy <artículo>*`
        ].join('\n')
      )
    }
    const price = Number(item.price)
    const coins = Number(user.coins || 0)
    if (command === 'buyall') {
      let bought = 0
      let spent = 0
      for (const [key, value] of Object.entries(ITEMS)) {
        if (Number(user.coins || 0) >= value.price) {
          user.coins -= value.price
          addItem(user, key, 1)
          bought += 1
          spent += value.price
        }
      }
      db.scheduleSave(800)
      return bought
        ? m.reply(`🛒 Compraste *${bought}* artículo(s) por *${formatCoins(spent)}* ${CURRENCY}.`)
        : m.reply('⚠️ No tienes monedas suficientes para comprar nada.')
    }
    if (coins < price) return m.reply(`⚠️ Necesitas *${price}* ${CURRENCY} y tienes *${formatCoins(coins)}*.`)
    user.coins = coins - price
    if (id === 'pokeball') {
      user.pokeballs = Number(user.pokeballs || 0) + 1
      db.scheduleSave(800)
      return m.reply(`✅ Compraste 🔴 *Pokeball* por *${price}* ${CURRENCY}.`)
    }
    if (PETS[id]) {
      if (!Array.isArray(user.pets)) user.pets = []
      user.pets.push({ id, name: PETS[id].name, hunger: 100, level: 1 })
    } else addItem(user, id, 1)
    db.scheduleSave(800)
    return m.reply(`✅ Compraste ${item.emoji} *${PETS[id]?.name || item.name}* por *${price}* ${CURRENCY}.`)
  }

  if (command === 'inventory' || command === 'inventario') {
    const inv = inventoryOf(user)
    const entries = Object.entries(inv).filter(([, qty]) => Number(qty) > 0)
    const pets = Array.isArray(user.pets) ? user.pets : []
    if (!entries.length && !pets.length) return m.reply(`🎒 Tu inventario está vacío.\nUsa *${prefix}buy* para comprar algo.`)
    return m.reply(
      [
        `🎒 *INVENTARIO* — ${config.botName}`,
        '',
        ...entries.map(([id, qty]) => `${ITEMS[id]?.emoji || '📦'} ${ITEMS[id]?.name || id} x${qty}`),
        ...pets.map((pet) => `🐾 ${pet.name} (nivel ${pet.level || 1}, hambre ${pet.hunger ?? 100})`)
      ].join('\n')
    )
  }

  if (command === 'petshop') {
    return m.reply(
      [
        `🐾 *TIENDA DE MASCOTAS* — ${config.botName}`,
        '',
        ...Object.entries(PETS).map(([key, pet]) => `${pet.emoji} *${key}* — ${pet.price} ${CURRENCY}`),
        '',
        `Usa *${prefix}buy <mascota>*`
      ].join('\n')
    )
  }

  if (command === 'feed') {
    if (!Array.isArray(user.pets) || !user.pets.length) {
      return m.reply(`🐾 No tienes mascotas. Compra una en *${prefix}petshop*.`)
    }
    const inv = inventoryOf(user)
    if (!Number(inv.comida || 0)) return m.reply(`⚠️ No tienes comida. Compra con *${prefix}buy comida*.`)
    inv.comida -= 1
    const pet = user.pets[0]
    pet.hunger = Math.min(100, Number(pet.hunger ?? 100) + 30)
    db.scheduleSave(800)
    return m.reply(`🍔 Alimentaste a *${pet.name}*. Hambre: *${pet.hunger}/100*.`)
  }

  if (command === 'heal' || command === 'repair') {
    const cost = 100
    if (Number(user.coins || 0) < cost) return m.reply(`⚠️ Necesitas *${cost}* ${CURRENCY} para curarte.`)
    user.coins -= cost
    user.health = 100
    db.scheduleSave(800)
    return m.reply('❤️ Tu salud se restauró al *100%*.')
  }

  if (command === 'adventure' || command === 'dungeon') {
    const cooldown = 15 * 60 * 1000
    const field = command === 'adventure' ? 'lastAdventure' : 'lastDungeon'
    const rest = Number(user[field] || 0) + cooldown - Date.now()
    if (rest > 0) return m.reply(`⏳ Espera *${waitTime(rest)}* para volver a ${command === 'adventure' ? 'explorar' : 'entrar a la dungeon'}.`)
    user[field] = Date.now()
    const roll = randomInt(1, 101)
    if (command === 'adventure') {
      if (roll <= 35) {
        const gain = randomInt(40, 140)
        user.coins = Number(user.coins || 0) + gain
        db.scheduleSave(800)
        return m.reply(`🏝️ Exploraste Fondo de Bikini y encontraste *${gain}* ${CURRENCY}.`)
      }
      if (roll <= 65) {
        const itemId = Object.keys(ITEMS)[randomInt(0, Object.keys(ITEMS).length)]
        addItem(user, itemId, 1)
        db.scheduleSave(800)
        return m.reply(`🎁 Encontraste ${ITEMS[itemId].emoji} *${ITEMS[itemId].name}* y lo guardaste en tu inventario.`)
      }
      const loss = Math.min(Number(user.coins || 0), randomInt(20, 80))
      user.coins = Math.max(0, Number(user.coins || 0) - loss)
      db.scheduleSave(800)
      return m.reply(`💥 Unos medusas te robaron *${loss}* ${CURRENCY}. ¡Vuelve a intentarlo!`)
    }
    if (roll <= 45) {
      const gain = randomInt(120, 320)
      user.coins = Number(user.coins || 0) + gain
      db.scheduleSave(800)
      return m.reply(`⚔️ ¡Venciste al monstruo de la dungeon y ganaste *${gain}* ${CURRENCY}!`)
    }
    const loss = Math.min(Number(user.coins || 0), randomInt(40, 120))
    user.coins = Math.max(0, Number(user.coins || 0) - loss)
    user.health = Math.max(10, Number(user.health ?? 100) - randomInt(10, 40))
    db.scheduleSave(800)
    return m.reply(`🛡️ El monstruo te venció. Perdiste *${loss}* ${CURRENCY} y algo de salud.`)
  }

  if (command === 'craft') {
    const inv = inventoryOf(user)
    if (Number(inv.espada || 0) > 0) return m.reply('🗡️ Ya tienes una espada en tu inventario.')
    if (Number(inv.pico || 0) < 1 || Number(inv.escudo || 0) < 1) {
      return m.reply(`⚙️ Para fabricar una espada necesitas: 1 pico + 1 escudo.\nUsa *${prefix}inventory* para ver lo que tienes.`)
    }
    inv.pico -= 1
    inv.escudo -= 1
    addItem(user, 'espada', 1)
    db.scheduleSave(800)
    return m.reply('🔨 Fabricaste 🗡️ *Espada de coral*.')
  }

  if (command === 'gacha') {
    const cost = 100
    if (Number(user.coins || 0) < cost) return m.reply(`⚠️ El gacha cuesta *${cost}* ${CURRENCY}.`)
    user.coins -= cost
    const ids = Object.keys(ITEMS)
    const id = ids[randomInt(0, ids.length)]
    addItem(user, id, 1)
    user.xp = Number(user.xp || 0) + 15
    db.scheduleSave(800)
    return m.reply(`🎰 El gacha te dio ${ITEMS[id].emoji} *${ITEMS[id].name}* y *15* XP.`)
  }

  if (command === 'judi') {
    const amount = parseAmount(String(text || '').trim() || args[0] || '')
    if (!amount) return m.reply(`🎲 Uso: *${prefix}judi 100*`)
    if (Number(user.coins || 0) < amount) return m.reply(`⚠️ No tienes *${amount}* ${CURRENCY}.`)
    const win = randomInt(1, 101) <= 45
    user.coins = Number(user.coins || 0) + (win ? amount : -amount)
    db.scheduleSave(800)
    return m.reply(
      win
        ? `🎲 ¡Ganaste! Recibes *${amount}* ${CURRENCY}. Total: *${formatCoins(user.coins)}*.`
        : `🎲 Perdiste *${amount}* ${CURRENCY}. Total: *${formatCoins(user.coins)}*.`
    )
  }

  if (command === 'weekly' || command === 'monthly') {
    const cooldown = command === 'weekly' ? 7 * 24 * 60 * 60 * 1000 : 30 * 24 * 60 * 60 * 1000
    const field = command === 'weekly' ? 'lastWeekly' : 'lastMonthly'
    const rest = Number(user[field] || 0) + cooldown - Date.now()
    if (rest > 0) return m.reply(`🎁 Ya reclamaste esta recompensa. Vuelve en *${waitTime(rest)}*.`)
    const reward = command === 'weekly' ? 500 : 2000
    const xp = command === 'weekly' ? 100 : 400
    user[field] = Date.now()
    user.coins = Number(user.coins || 0) + reward
    user.xp = Number(user.xp || 0) + xp
    db.scheduleSave(800)
    return m.reply(`🎁 Recompensa ${command === 'weekly' ? 'semanal' : 'mensual'}: *${reward}* ${CURRENCY} y *${xp}* XP.`)
  }

  if (command === 'upgrade') {
    const level = Number(user.upgrade || 0)
    const cost = 500 * (level + 1)
    if (Number(user.coins || 0) < cost) return m.reply(`⚙️ Mejora nivel *${level + 1}*: cuesta *${cost}* ${CURRENCY}.`)
    user.coins -= cost
    user.upgrade = level + 1
    db.scheduleSave(800)
    return m.reply(`⬆️ ¡Mejora aplicada! Ahora tienes nivel de mejora *${level + 1}*.`)
  }

  return m.reply(`⚠️ Comando *${command}* no reconocido.`)
}
