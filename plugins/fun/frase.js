import config from '../../config.js'
import { pickRandom } from '../../lib/functions.js'

const FRASES = [
  'El éxito es la suma de pequeños esfuerzos repetidos día tras día.',
  'No esperes el momento perfecto: toma el momento y hazlo perfecto.',
  'Cada día es una nueva oportunidad para aprender algo nuevo.',
  'La disciplina pesa más que la motivación.',
  'Si puedes imaginarlo, puedes programarlo.',
  'Los errores son solo pistas hacia la solución.',
  'Grandes cosas nunca vienen de zonas de confort.',
  'Hazlo con miedo, pero hazlo.',
  'Tu único límite es lo que aún no has aprendido.',
  'Paso a paso se llega lejos.'
]

export default {
  name: 'frase',
  alias: ['consejo', 'quote', 'motivacion'],
  category: 'fun',
  desc: 'Envía una frase motivadora o un consejo',
  usage: 'frase',
  cooldown: 3,
  async run(m) {
    return m.reply(`✨ *${config.botName}* — Frase del día\n\n"${pickRandom(FRASES)}"`)
  }
}
