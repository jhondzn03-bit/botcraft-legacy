import config from '../../config.js'

const QUESTIONS = [
  { q: '¿Cuál es el planeta más grande del sistema solar?', options: ['Marte', 'Júpiter', 'Saturno', 'Neptuno'], answer: 2 },
  { q: '¿Cuántos continentes hay en el mundo?', options: ['5', '6', '7', '8'], answer: 3 },
  { q: '¿Quién escribió "Cien años de soledad"?', options: ['Mario Vargas Llosa', 'Gabriel García Márquez', 'Pablo Neruda', 'Jorge Luis Borges'], answer: 2 },
  { q: '¿Cuál es el océano más grande?', options: ['Atlántico', 'Índico', 'Pacífico', 'Ártico'], answer: 3 },
  { q: '¿En qué país se inventó el fútbol moderno?', options: ['Brasil', 'Inglaterra', 'Argentina', 'Italia'], answer: 2 },
  { q: '¿Cuántos jugadores tiene un equipo de baloncesto en cancha?', options: ['5', '6', '7', '4'], answer: 1 },
  { q: '¿Cuál es el metal más abundante en la corteza terrestre?', options: ['Hierro', 'Aluminio', 'Cobre', 'Oro'], answer: 2 },
  { q: '¿Qué lenguaje de programación creó el bot?', options: ['Python', 'JavaScript', 'PHP', 'Ruby'], answer: 2 },
  { q: '¿Cuál es la capital de Japón?', options: ['Osaka', 'Kioto', 'Tokio', 'Nagoya'], answer: 3 },
  { q: '¿Cuántos lados tiene un hexágono?', options: ['5', '6', '7', '8'], answer: 2 }
]

const active = new Map()

export default {
  name: 'trivia',
  alias: ['pregunta'],
  category: 'juegos',
  desc: 'Juega trivia: responde con el número de la opción correcta',
  usage: 'trivia | trivia <1-4>',
  cooldown: 2,
  async run(m, { args }) {
    const current = active.get(m.chat)

    if (args[0] && current) {
      const choice = Number(args[0])
      if (!Number.isInteger(choice) || choice < 1 || choice > 4) {
        return m.reply('✏️ Responde con un número del 1 al 4.')
      }
      if (Date.now() > current.expires) {
        active.delete(m.chat)
        return m.reply(`⌛ Se acabó el tiempo.\nLa respuesta era *${current.question.options[current.question.answer - 1]}*.`)
      }
      active.delete(m.chat)
      const correct = choice === current.question.answer
      return m.reply(
        correct
          ? `✅ *¡Correcto!* +${current.reward} XP\n\n— ${config.botName}`
          : `❌ *Incorrecto.* La respuesta era *${current.question.options[current.question.answer - 1]}*.\n\n— ${config.botName}`
      )
    }

    if (args[0] && !current) return m.reply('❓ No hay una trivia activa. Usa *#trivia* para empezar.')

    const question = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)]
    active.set(m.chat, { question, expires: Date.now() + 60000, reward: 15 })
    return m.reply(
      [
        `🎮 *TRIVIA — ${config.botName}*`,
        '',
        `❓ ${question.q}`,
        '',
        ...question.options.map((option, index) => `*${index + 1}.* ${option}`),
        '',
        '⏱️ Tienes 60 segundos. Responde: *#trivia 1*'
      ].join('\n')
    )
  }
}
