import config from '../../config.js'
import { displayName, randomInt } from '../../lib/functions.js'
import { db } from '../../lib/database.js'
import { sendButtons, sendFlow } from '../../lib/buttons.js'

/**
 * Sorteo: dos modos.
 * 1. Registro semanal: .sorteo nombre | numero | premio
 *    Guarda el registro y muestra botones para elegir el día de la semana.
 * 2. Sorteo rápido: .sorteo sin argumentos elige un miembro al azar del grupo.
 */
const MENSAJES = [
  '*@%u ¡Felicidades! Eres el ganador del sorteo.*\n*¡Disfruta de tu premio 🥳!*',
  '*@%u ¡Enhorabuena! Has sido seleccionado como el ganador del sorteo. ¡Bien hecho! 🎉*',
  '*@%u ¡La suerte te sonríe! Has sido seleccionado como el ganador del sorteo.*\n*¡Aprovecha al máximo tu premio! 🍨*',
  '*@%u ¡No te lo vas a creer! Eres el ganador del sorteo. ¡Parece que la suerte te ha sonreído!* 😯',
  '*@%u ¡Lo lograste! Eres el ganador del sorteo. ¡No te rindas, sigue participando y quién sabe, tal vez ganes de nuevo!* 😊',
  '*@%u ¡Ganaste! Eres el afortunado ganador del sorteo. 🏆*',
  '*@%u ¡Enhorabuena! Has sido seleccionado como el ganador del sorteo. ¡No te preocupes, no te vamos a pedir que devuelvas el premio! 🎊*'
]

const DIAS = ['LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO', 'DOMINGO']
const DIAS_LINDOS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
const DIA_EMOJI = ['🪾', '🪾', '🪾', '🪾', '🪾', '🪾', '🪾']

const chatStore = (chat) => {
  if (!db.data.sorteos) db.data.sorteos = {}
  if (!db.data.sorteos[chat]) db.data.sorteos[chat] = { nextId: 1, entries: [] }
  if (!Array.isArray(db.data.sorteos[chat].entries)) db.data.sorteos[chat].entries = []
  if (!db.data.sorteos[chat].nextId) db.data.sorteos[chat].nextId = 1
  return db.data.sorteos[chat]
}

const elegir = (lista, conn) => {
  const candidatos = lista.filter((jid) => jid && !jid.startsWith('status@'))
  // El bot no se sortea a sí mismo: siempre ganaría una cuenta sin gracia.
  const humanos = candidatos.filter((jid) => jid !== conn.user?.id)
  return humanos.length ? humanos : candidatos
}

const parseDatos = (text) =>
  String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('|').map((part) => part.trim())
      if (parts.length < 3) return null
      const [name, number, ...prizeParts] = parts
      const prize = prizeParts.join(' | ').trim()
      const digits = number.replace(/\D/g, '')
      if (!name || digits.length < 7 || !prize) return null
      return { name, number, prize, numberDigits: digits }
    })

const listaSemanal = (chat) => {
  const store = chatStore(chat)
  const lineas = [
    '.𓋜 ݁  𝗟𝗜𝗦𝗧𝗔 𝗗𝗘 𝗦𝗢𝗥𝗧𝗘𝗢𝗦 爱',
    '> Registro de actividad semanal',
    ''
  ]
  DIAS.forEach((dia, index) => {
    lineas.push(`೯ (*ᴗ͈ˬᴗ͈)ꕤ. \`${dia}\` ${DIA_EMOJI[index]}˚₊‧`)
    const delDia = store.entries.filter((entry) => entry.day === index)
    for (const entry of delDia) {
      lineas.push(`✿ ${entry.name} | ${entry.number} | ${entry.prize}`)
    }
    if (!delDia.length) lineas.push('✿')
    lineas.push('', '╰┈➤  ᴇxᴛʀᴀs', '✾', '')
  })
  return `${lineas.join('\n').trim()}\n\n> ${store.entries.length} sorteos registrados`
}

const mensajeRegistro = (entries) => {
  const lineas = [
    '‧˚꒰  *SORTEO AGREGADO*  💐',
    '    ꒷꒦︶꒷꒦︶ ๋ ࣭ ⭑  ࣭ ๋︶꒦︶꒷꒦꒷',
    '',
    '✰ *Completa tu registro* usando los *botones* para guardar tu *sorteo*',
    'ゐ *Solo tu puedes anotarte* en este *registro*',
    '',
    '˙ 𐔌՞. .՞𐦯   •   `ᴅᴀᴛᴏs` ˚  .  🌸  ᵎᵎ'
  ]
  for (const entry of entries) {
    lineas.push(
      `> ׅ  ׄ  ✿݁ *𝐍⍺me* : ${entry.name}`,
      `> ׅ  ׄ  め *𝐍um* : ${entry.number}`,
      `> ׅ  ׄ  の *𝐏remīo* : ${entry.prize}`,
      ''
    )
  }
  lineas.push('𝐒elecciona el dia para anotar tu sorteo en la lista semanal')
  return lineas.join('\n')
}

const ayudaSorteo = (prefix = '.') =>
  '🕯️ *REGISTRAR SORTEO*\n\n' +
  '*Ingresa* tu *nombre*, *numero* y el *premio* sorteado para *registrar*\n\n' +
  '`Ejemplo:`\n' +
  `➺ *${prefix}sorteo* nombre | numero | premio`

// Fila "Hoy" + los 7 días, como en la lista "Seleccionar día".
const filasDia = (entry) => {
  const hoy = (new Date().getDay() + 6) % 7
  return [
    {
      title: '✿ Hoy',
      description: `Registra tu sorteo en ${DIAS_LINDOS[hoy]}`,
      id: `sorteo dia ${entry.id} ${hoy}`
    },
    ...DIAS_LINDOS.map((dia, index) => ({
      title: `✿ ${dia}`,
      description: 'Registra tu sorteo en este día',
      id: `sorteo dia ${entry.id} ${index}`
    }))
  ]
}

const botonDia = (entry) => ({
  text: '📅 Seleccionar día',
  title: 'Seleccionar día',
  sections: [
    {
      title: 'Selecciona un día para registrar tu sorteo',
      rows: filasDia(entry)
    }
  ]
})

const registrar = async (m, { conn, text, prefix = '.' }) => {
  const datos = parseDatos(text)
  if (!datos.length) {
    return m.reply(ayudaSorteo(prefix))
  }
  const store = chatStore(m.chat)
  const entries = datos.map((item) => {
    const entry = {
      id: store.nextId++,
      name: item.name,
      number: item.number,
      numberDigits: item.numberDigits,
      prize: item.prize,
      sender: m.sender,
      senderNumber: m.senderNumber,
      day: null,
      createdAt: Date.now()
    }
    store.entries.push(entry)
    return entry
  })
  db.scheduleSave(1000)
  for (const entry of entries) {
    try {
      await sendFlow(conn, m.chat, {
        text: mensajeRegistro([entry]),
        footer: `${config.botEmoji} ${config.botName}`,
        buttons: [botonDia(entry)],
        quoted: m.raw
      })
    } catch {
      await sendButtons(conn, m.chat, {
        text: mensajeRegistro([entry]),
        buttons: [{ text: '📅 Seleccionar día', id: `sorteo dia ${entry.id} 0` }],
        quoted: m.raw
      }).catch(() => {})
    }
  }
  return true
}

const asignarDia = async (m, args) => {
  const id = Number(args[1])
  const index = Number(args[2])
  if (!Number.isInteger(id) || !Number.isInteger(index) || index < 0 || index >= DIAS.length) {
    return m.reply('❌ Día o sorteo no válido.')
  }
  const store = chatStore(m.chat)
  const entry = store.entries.find((item) => item.id === id)
  if (!entry) return m.reply('❌ Ese sorteo ya no existe.')
  const mine = entry.senderNumber === m.senderNumber || entry.sender === m.sender
  if (!mine) return m.reply('🚫 Solo la persona que registró el sorteo puede elegir su día.')
  entry.day = index
  db.scheduleSave(1000)
  return m.reply(`✅ *${entry.name}* anotado el *${DIAS[index]}*.\nUsa *.sorteo list* para ver la lista.`)
}

const sorteoRapido = async (m, { conn, metadata }) => {
  const participantes = (metadata?.participants || []).map((participant) => participant.id)
  const candidatos = elegir(participantes, conn)

  if (!candidatos.length) {
    return m.reply('❌ No pude leer los miembros del grupo para sortear.')
  }

  const ganador = candidatos[randomInt(0, candidatos.length)]
  const segundo = candidatos.length > 1
    ? candidatos.filter((jid) => jid !== ganador)[randomInt(0, candidatos.length - 1)]
    : ganador

  const texto = MENSAJES[randomInt(0, MENSAJES.length)].replace(
    '%u',
    displayName(ganador, metadata)
  )

  return conn.sendMessage(
    m.chat,
    { text: texto, mentions: [ganador, segundo] },
    { quoted: m.raw }
  )
}

export default {
  name: 'sorteo',
  alias: ['sortear'],
  category: 'fun',
  desc: 'Registra sorteos semanales con nombre | numero | premio, o sortea un miembro al azar',
  usage: 'sorteo [nombre | numero | premio] | sorteo list',
  group: true,
  cooldown: 4,
  async run(m, { conn, metadata, text, args, prefix = '.' }) {
    const first = String(args?.[0] || '').toLowerCase()
    if (first === 'list' || first === 'lista') {
      return m.reply(listaSemanal(m.chat))
    }
    if (first === 'dia') {
      return asignarDia(m, args)
    }
    if (first === 'random' || first === 'azar' || first === 'rapido' || first === 'rápido') {
      return sorteoRapido(m, { conn, metadata })
    }
    return registrar(m, { conn, text, prefix })
  }
}
