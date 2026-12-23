/**
 * Comandos de diversión: etiquetas aleatorias, tops del grupo, parejas,
 * frases, cumpleaños, perfiles y utilidades de texto.
 */
import config from '../config.js'
import db from './database.js'
import {
  displayName,
  mentionJid,
  pickRandom,
  randomInt,
  resolveTargetJid
} from './functions.js'

const LABELS = {
  manca: { emoji: '🤕', text: (a, n) => `${a} es ${n}% manca` },
  manco: { emoji: '🤕', text: (a, n) => `${a} es ${n}% manco` },
  pajera: { emoji: '🔥', text: (a, n) => `${a} es ${n}% pajera` },
  pajero: { emoji: '🔥', text: (a, n) => `${a} es ${n}% pajero` },
  prostituta: { emoji: '💃', text: (a, n) => `${a} es ${n}% prostituta` },
  prostituto: { emoji: '🕺', text: (a, n) => `${a} es ${n}% prostituto` },
  puta: { emoji: '😂', text: (a, n) => `${a} es ${n}% puta` },
  puto: { emoji: '😂', text: (a, n) => `${a} es ${n}% puto` },
  rata: { emoji: '🐀', text: (a, n) => `${a} es ${n}% rata` },
  gay2: { emoji: '🏳️‍🌈', text: (a, n) => `${a} es ${n}% gay` },
  critico: { emoji: '🎯', text: (a, n) => `${a} tiene ${n}% de precisión crítica` }
}

const FRASES = {
  famososfrase: [
    '«La vida es como una caja de chocolates: nunca sabes lo que te va a tocar.»',
    '«No cuentes los días, haz que los días cuenten.»',
    '«El éxito es la suma de pequeños esfuerzos repetidos día tras día.»',
    '«Si puedes soñarlo, puedes hacerlo.»',
    '«La imaginación es más importante que el conocimiento.»'
  ],
  fraseromantica: [
    '«Si el amor fuera agua, te ahogarías en mi corazón.»',
    '«Cada día a tu lado es mi lugar favorito en el mundo.»',
    '«Eres mi persona favorita en todo Fondo de Bikini.»',
    '«Contigo hasta las medusas parecen bonitas.»',
    '«Mi corazón late más fuerte cuando veo tu nombre.»'
  ],
  frasesabia: [
    '«El que madruga, encuentra la piña más dulce.»',
    '«No dejes para mañana lo que puedes comer hoy en el Krusty Krab.»',
    '«El conocimiento es como el coral: crece despacio pero firme.»',
    '«Quien no arriesga no gana una hamburguesa.»',
    '«La paciencia es la mejor amiga de un buen plan.»'
  ],
  pensamiento: [
    'Pensamiento del día: si las medusas volaran, necesitaríamos paraguas.',
    'Pensamiento del día: el que todo lo sabe, aún no ha preguntado nada.',
    'Pensamiento del día: una sonrisa cuesta menos que una hamburguesa y alimenta más.',
    'Pensamiento del día: hoy es un buen día para aprender algo nuevo.',
    'Pensamiento del día: no hay atajo para el éxito, solo constancia.'
  ],
  dato: [
    'Los caracoles pueden dormir hasta 3 años.',
    'Las estrellas de mar no tienen cerebro.',
    'El corazón de una ballena azul es del tamaño de un coche pequeño.',
    'Las esponjas de mar no tienen órganos, pero viven miles de años.',
    'Los pulpos tienen tres corazones y sangre azul.',
    'La Gran Barrera de Coral es la estructura más grande hecha por seres vivos.'
  ]
}

const TOP_TITLES = {
  topburros: '🏆 TOP BURROS',
  topfeos: '🏆 TOP FEOS',
  topfieles: '🏆 TOP FIELES',
  topfracasados: '🏆 TOP FRACASADOS',
  topgays: '🏆 TOP GAYS',
  topinfieles: '🏆 TOP INFIELES',
  topingenieros: '🏆 TOP INGENIEROS',
  toplindos: '🏆 TOP LINDOS',
  topmachos: '🏆 TOP MACHOS',
  topmancos: '🏆 TOP MANCOS',
  topotakus: '🏆 TOP OTAKUS',
  toppajeros: '🏆 TOP PAJEROS',
  toptransexuales: '🏆 TOP TRANSEXUALES',
  topfemboys: '🏆 TOP FEMBOYS',
  topparejas: '🏆 TOP PAREJAS'
}

const bdd = (day, month) => {
  const mm = String(month).padStart(2, '0')
  const dd = String(day).padStart(2, '0')
  return `${dd}/${mm}`
}

const parseBirth = (raw = '') => {
  const match = String(raw).match(/(\d{1,2})[/\-.](\d{1,2})(?:[/\-.](\d{2,4}))?/)
  if (!match) return ''
  const day = Number(match[1])
  const month = Number(match[2])
  if (day < 1 || day > 31 || month < 1 || month > 12) return ''
  return bdd(day, month)
}

const todayBirth = () => {
  const now = new Date()
  return bdd(now.getDate(), now.getMonth() + 1)
}

export const extraFun = async (command, m, ctx = {}) => {
  const { text = '', args = [], metadata, user, prefix = '.', conn } = ctx

  if (LABELS[command]) {
    const target = resolveTargetJid(m, text) || m.sender
    const label = LABELS[command]
    const number = randomInt(1, 101)
    const mention = mentionJid(target, metadata)
    return m.reply(`${label.emoji} ${label.text(`@${String(mention).split('@')[0]}`, number)}`, {
      mentions: [mention]
    })
  }

  if (command === 'bang') {
    const target = resolveTargetJid(m, text) || m.sender
    const mention = mentionJid(target, metadata)
    return m.reply(`🔫 *BANG!* @${String(mention).split('@')[0]} ha sido eliminado del grupo.`, {
      mentions: [mention]
    })
  }

  if (command === 'formarpareja') {
    const participants = (metadata?.participants || []).map((p) => p.id).filter(Boolean)
    if (!m.isGroup || participants.length < 2) return m.reply('💘 Este comando solo funciona en grupos con al menos 2 miembros.')
    const target = resolveTargetJid(m, text)
    let a = mentionJid(m.sender, metadata)
    let b = target ? mentionJid(target, metadata) : mentionJid(pickRandom(participants), metadata)
    if (a === b) b = mentionJid(pickRandom(participants.filter((p) => mentionJid(p, metadata) !== a)), metadata)
    const percent = randomInt(20, 101)
    return m.reply(
      `💘 *PAREJA DEL DÍA*\n\n@${String(a).split('@')[0]} + @${String(b).split('@')[0]} = *${percent}%* ❤️`,
      { mentions: [a, b] }
    )
  }

  if (command === '2opciones') {
    const raw = String(text || '').trim()
    const parts = raw.split(/\s+(?:o|u|\|)\s+/i).map((item) => item.trim()).filter(Boolean)
    if (parts.length < 2) return m.reply(`🎯 Uso: *${prefix}2opciones pizza o hamburguesa*`)
    return m.reply(`🎯 Elijo: *${pickRandom(parts)}*`)
  }

  if (command === 'afk') {
    const reason = String(text || '').trim()
    if (user.afk) {
      user.afk = false
      user.afkReason = ''
      db.scheduleSave(500)
      return m.reply('👋 Ya estás de vuelta. AFK desactivado.')
    }
    user.afk = true
    user.afkReason = reason.slice(0, 120)
    db.scheduleSave(500)
    return m.reply(`💤 AFK activado${reason ? `: ${reason}` : ''}.`)
  }

  if (command === 'setbirth' || command === 'delbirth') {
    if (command === 'delbirth') {
      user.birthday = ''
      db.scheduleSave(500)
      return m.reply('🗑️ Tu cumpleaños fue eliminado.')
    }
    const date = parseBirth(text)
    if (!date) return m.reply(`🎂 Uso: *${prefix}setbirth 25/12*`)
    user.birthday = date
    db.scheduleSave(500)
    return m.reply(`🎂 Cumpleaños guardado: *${date}*`)
  }

  if (command === 'cumplea') {
    const target = resolveTargetJid(m, text) || m.sender
    const other = db.user(target)
    const mention = mentionJid(target, metadata)
    return m.reply(
      other.birthday
        ? `🎂 @${String(mention).split('@')[0]} cumple el *${other.birthday}*.`
        : `🎂 @${String(mention).split('@')[0]} no tiene cumpleaños guardado.`,
      { mentions: [mention] }
    )
  }

  if (command === 'birthdays' || command === 'allbirthdays') {
    const today = todayBirth()
    const entries = Object.entries(db.data.users || {})
      .filter(([, item]) => item.birthday)
      .filter(([, item]) => (command === 'birthdays' ? item.birthday === today : true))
    if (!entries.length) {
      return m.reply(command === 'birthdays' ? '🎂 No hay cumpleaños hoy.' : '🎂 No hay cumpleaños guardados.')
    }
    const lines = entries.slice(0, 30).map(([jid, item]) => `• @${String(jid).split('@')[0]} — ${item.birthday}`)
    return m.reply(
      [
        command === 'birthdays' ? `🎉 *CUMPLEAÑOS DE HOY (${today})*` : '🎂 *CUMPLEAÑOS*',
        '',
        ...lines
      ].join('\n'),
      { mentions: entries.slice(0, 30).map(([jid]) => jid) }
    )
  }

  if (FRASES[command]) {
    return m.reply(`${pickRandom(FRASES[command])}\n\n— ${config.botName}`)
  }

  if (command === 'setdesc') {
    const raw = String(text || '').trim()
    if (!raw) return m.reply(user.desc ? `📝 Tu descripción: ${user.desc}` : `📝 Uso: *${prefix}setdesc <texto>*`)
    user.desc = raw.slice(0, 200)
    db.scheduleSave(500)
    return m.reply('📝 Descripción guardada.')
  }

  if (command === 'setfav') {
    const raw = String(text || '').trim()
    if (!raw) return m.reply(user.fav ? `💖 Tu favorito: ${user.fav}` : `💖 Uso: *${prefix}setfav <cosa o persona>*`)
    user.fav = raw.slice(0, 100)
    db.scheduleSave(500)
    return m.reply(`💖 Favorito guardado: *${user.fav}*`)
  }

  if (command === 'setgenre' || command === 'delgenre') {
    if (command === 'delgenre') {
      user.genre = ''
      db.scheduleSave(500)
      return m.reply('🗑️ Género eliminado.')
    }
    const raw = String(text || '').trim()
    if (!raw) return m.reply(user.genre ? `🏷️ Tu género: ${user.genre}` : `🏷️ Uso: *${prefix}setgenre <texto>*`)
    user.genre = raw.slice(0, 40)
    db.scheduleSave(500)
    return m.reply(`🏷️ Género guardado: *${user.genre}*`)
  }

  if (command === 'personalidad') {
    const types = ['INTJ', 'ENFP', 'INFP', 'ESTJ', 'ISFJ', 'ENTP', 'ESFP', 'ISTP', 'ENFJ', 'ISTJ']
    const type = pickRandom(types)
    return m.reply(`🧠 Personalidad de @${String(mentionJid(m.sender, metadata)).split('@')[0]}: *${type}*\n\n> Resultado aleatorio de Fondo de Bikini.`, {
      mentions: [m.sender]
    })
  }

  if (command === 'nombreninja') {
    const name = String(m.pushName || displayName(m.sender, metadata) || 'sensei').split(/\s+/)[0]
    const suffix = pickRandom(['Kun', 'Ryu', 'Kaze', 'Hikari', 'Kage', 'Tsuki', 'Hoshi', 'Tora'])
    return m.reply(`🥷 Tu nombre ninja es: *${name} ${suffix}*`)
  }

  if (command === 'simi') {
    const raw = String(text || '').trim()
    if (!raw) return m.reply(`💬 Uso: *${prefix}simi <texto>*`)
    const replies = [
      '¡Jajaja, qué bueno!',
      'No entendí nada, pero suena interesante.',
      '¿Eso lo aprendiste en la academia?',
      'Yo solo sé que no sé nada.',
      'Cuéntame más, soy todo oídos (o pinzas).',
      '¡Buen punto! Sigue así.',
      'Mejor pregúntale a Don Cangrejo.'
    ]
    return m.reply(`🦜 ${pickRandom(replies)}`)
  }

  if (command === 'msg') {
    const target = resolveTargetJid(m, text)
    const raw = String(text || '').trim()
    if (!target) return m.reply(`📨 Uso: *${prefix}msg @usuario <mensaje>*`)
    const message = raw.replace(/@\d+/g, '').trim()
    if (!message) return m.reply('✏️ Escribe el mensaje después de la mención.')
    const mention = mentionJid(target, metadata)
    return m.reply(`📨 Mensaje para @${String(mention).split('@')[0]}:\n\n${message}`, { mentions: [mention] })
  }

  if (TOP_TITLES[command]) {
    if (!m.isGroup) return m.reply('🏆 Los tops solo funcionan en grupos.')
    const participants = (metadata?.participants || []).map((p) => p.id).filter(Boolean)
    if (participants.length < 2) return m.reply('🏆 Necesito al menos 2 miembros en el grupo.')
    const pool = [...participants].sort(() => Math.random() - 0.5)
    if (command === 'topparejas') {
      const pairs = []
      for (let i = 0; i + 1 < pool.length && pairs.length < 3; i += 2) {
        pairs.push([pool[i], pool[i + 1]])
      }
      const lines = pairs.map(([a, b], index) => `${index + 1}. @${String(mentionJid(a, metadata)).split('@')[0]} + @${String(mentionJid(b, metadata)).split('@')[0]} — *${randomInt(40, 101)}%*`)
      return m.reply([`💞 *${TOP_TITLES[command]}*`, '', ...lines].join('\n'), {
        mentions: pairs.flat().map((jid) => mentionJid(jid, metadata))
      })
    }
    const chosen = pool.slice(0, Math.min(3, pool.length))
    const lines = chosen.map((jid, index) => `${index + 1}. @${String(mentionJid(jid, metadata)).split('@')[0]} — *${randomInt(30, 101)}%*`)
    return m.reply([`${TOP_TITLES[command]}`, '', ...lines, '', `— ${config.botName}`].join('\n'), {
      mentions: chosen.map((jid) => mentionJid(jid, metadata))
    })
  }

  if (command === 'txt' || command === 'txt2') {
    const raw = String(text || '').trim()
    if (!raw) return m.reply(`🔤 Uso: *${prefix}${command} <texto>*`)
    const style = command === 'txt2' ? 'bold' : 'normal'
    const lines = raw.match(/.{1,28}(\s|$)/g) || [raw]
    return m.reply(`🔤 *${style === 'bold' ? 'TEXTO' : 'TEXTO'}*\n\n${lines.map((line) => line.trim()).join('\n')}`)
  }

  return m.reply(`⚠️ Comando *${command}* no reconocido.`)
}
