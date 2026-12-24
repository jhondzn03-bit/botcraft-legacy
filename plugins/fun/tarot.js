import config from '../../config.js'

const MONTHS = {
  enero: 1,
  ene: 1,
  febrero: 2,
  feb: 2,
  marzo: 3,
  mar: 3,
  abril: 4,
  abr: 4,
  mayo: 5,
  may: 5,
  junio: 6,
  jun: 6,
  julio: 7,
  jul: 7,
  agosto: 8,
  ago: 8,
  septiembre: 9,
  setiembre: 9,
  sep: 9,
  oct: 10,
  octubre: 10,
  noviembre: 11,
  nov: 11,
  diciembre: 12,
  dic: 12
}

const SIGNS = [
  { name: 'Aries', emoji: '♈', from: [3, 21], to: [4, 19] },
  { name: 'Tauro', emoji: '♉', from: [4, 20], to: [5, 20] },
  { name: 'Géminis', emoji: '♊', from: [5, 21], to: [6, 20] },
  { name: 'Cáncer', emoji: '♋', from: [6, 21], to: [7, 22] },
  { name: 'Leo', emoji: '♌', from: [7, 23], to: [8, 22] },
  { name: 'Virgo', emoji: '♍', from: [8, 23], to: [9, 22] },
  { name: 'Libra', emoji: '♎', from: [9, 23], to: [10, 22] },
  { name: 'Escorpio', emoji: '♏', from: [10, 23], to: [11, 21] },
  { name: 'Sagitario', emoji: '♐', from: [11, 22], to: [12, 21] },
  { name: 'Capricornio', emoji: '♑', from: [12, 22], to: [1, 19] },
  { name: 'Acuario', emoji: '♒', from: [1, 20], to: [2, 18] },
  { name: 'Piscis', emoji: '♓', from: [2, 19], to: [3, 20] }
]

const CARDS = [
  ['El Loco', 'Empieza algo nuevo sin miedo. Da el primer paso.'],
  ['El Mago', 'Tienes las herramientas. Usa lo que ya sabes.'],
  ['La Sacerdotisa', 'Escucha tu intuición antes de decidir.'],
  ['La Emperatriz', 'Crece lo que cuidas. Buen momento para crear.'],
  ['El Emperador', 'Pon orden y reglas claras. La disciplina te ayuda.'],
  ['El Sumo Sacerdote', 'Pide consejo a alguien de confianza.'],
  ['Los Enamorados', 'Elige con el corazón y cuida tus vínculos.'],
  ['El Carro', 'Avanza con decisión. El esfuerzo dará fruto.'],
  ['La Justicia', 'Actúa con verdad. Cada acción tiene su respuesta.'],
  ['El Ermitaño', 'Tómate un tiempo para pensar. La respuesta está dentro.'],
  ['La Rueda de la Fortuna', 'Algo cambia a tu favor. Aprovecha la oportunidad.'],
  ['La Fuerza', 'Tendrás calma y valor. No te rindas.'],
  ['El Colgado', 'Mira el problema desde otro lado.'],
  ['La Muerte', 'Cierra un ciclo. Algo nuevo viene después.'],
  ['La Templanza', 'Busca el equilibrio. Ve despacio pero seguro.'],
  ['El Diablo', 'Cuidado con una tentación o un mal hábito.'],
  ['La Torre', 'Un cambio brusco te libera de lo que no sirve.'],
  ['La Estrella', 'Hay esperanza. Sigue tus sueños con fe.'],
  ['La Luna', 'No todo es lo que parece. Espera antes de actuar.'],
  ['El Sol', 'Éxito, alegría y buena energía. Brilla.'],
  ['El Juicio', 'Es momento de despertar y tomar una decisión.'],
  ['El Mundo', 'Cierras una etapa con éxito. Meta cumplida.']
]

const normalize = (value = '') =>
  String(value)
    .normalize('NFKC')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

const signForDate = (day, month) => {
  for (const sign of SIGNS) {
    const [fm, fd] = sign.from
    const [tm, td] = sign.to
    if (fm <= tm) {
      if ((month === fm && day >= fd) || (month === tm && day <= td) || (month > fm && month < tm)) return sign
    } else if ((month === fm && day >= fd) || (month === tm && day <= td) || month > fm || month < tm) {
      return sign
    }
  }
  return null
}

/** Detecta el signo por fecha escrita ("4 de junio", "04/06") o por nombre. */
export const signFromText = (input = '') => {
  const text = normalize(input)
  const dayMonth = text.match(/(\d{1,2})\s*(?:de\s+)?([a-z]+)/)
  if (dayMonth) {
    const day = Number(dayMonth[1])
    const month = MONTHS[dayMonth[2]]
    if (month && day >= 1 && day <= 31) {
      const sign = signForDate(day, month)
      if (sign) return { ...sign, date: `${day} de ${dayMonth[2]}` }
    }
  }
  const numeric = text.match(/(\d{1,2})\s*[\/\-.]\s*(\d{1,2})(?:\s*[\/\-.]\s*\d{2,4})?/)
  if (numeric) {
    let day = Number(numeric[1])
    let month = Number(numeric[2])
    if (month > 12 && day <= 12) [day, month] = [month, day]
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      const sign = signForDate(day, month)
      if (sign) return { ...sign, date: `${day}/${month}` }
    }
  }
  const byName = SIGNS.find((sign) => text.includes(normalize(sign.name)))
  return byName ? { ...byName, date: null } : null
}

const drawCards = (count = 3) => {
  const deck = [...CARDS]
  const picked = []
  while (picked.length < count && deck.length) {
    const index = Math.floor(Math.random() * deck.length)
    picked.push(deck.splice(index, 1)[0])
  }
  return picked
}

const POSITIONS = ['Pasado', 'Presente', 'Futuro']

export default {
  name: 'tarot',
  alias: ['tarotista', 'arcanos'],
  category: 'fun',
  desc: 'Leee tu tarot y descubre tu signo del zodiaco',
  usage: 'tarot <pregunta o fecha de nacimiento>',
  cooldown: 0,
  async run(m, { text, prefix }) {
    const p = prefix || config.prefix[0] || '.'
    const question = String(text || '').trim()
    if (!question) {
      return m.reply(
        [
          '🔮 *TAROT DE CUERVO GÉMINIS* 🌑',
          '',
          'Escribe tu pregunta o tu fecha de nacimiento.',
          `Ejemplo: *${p}tarot ¿qué me espera en el amor? Nací el 4 de junio*`
        ].join('\n')
      )
    }

    const sign = signFromText(question)
    const cards = drawCards(3)
    const lines = [
      `🔮 *${config.botName} · TAROT* 🌑`,
      '',
      `❓ ${question}`,
      ''
    ]
    if (sign) {
      lines.push(
        `♊ Signo: *${sign.name}* ${sign.emoji}${sign.date ? ` · ${sign.date}` : ''}`,
        '✨ Tu lectura de hoy:',
        ''
      )
    }
    lines.push('🃏 *Tus tres cartas:*')
    cards.forEach(([name, meaning], index) => {
      lines.push(`▸ *${POSITIONS[index]}* — ${name}`, `  ${meaning}`)
    })
    lines.push('', `🐦‍⬛ Consejo: ${cards[1][1]}`, '', `_${config.author} · ${config.shortName}_`)
    return m.reply(lines.join('\n'))
  }
}
