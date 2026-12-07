import config from '../../config.js'
import { pickRandom, mentionText, resolveTargetJid } from '../../lib/functions.js'

const LINES = [
  'Si la belleza fuera un delito, tú serías cadena perpetua. 😍',
  '¿Tienes mapa? Porque me perdí en tu mirada. 🗺️',
  'No eres mi tipo… eres mi favorito. 💘',
  'Dios te dio cara de ángel y a mí suerte de conocerte. ✨',
  'Tu sonrisa debería estar prohibida por exceso de encanto. 😏',
  'Si me preguntan qué es la perfección, te muestro tu foto. 📸',
  'Contigo hasta el WiFi se conecta más rápido. 📶',
  'Eres como el café: me despiertas y me encantas. ☕',
  'No necesito Google para buscarte: ya sé dónde está lo mejor. 🔍',
  'Tu nombre debería estar en el diccionario junto a "hermosura". 📖'
]

export default {
  name: 'piropo',
  alias: ['piropear', 'flirt'],
  category: 'fun',
  desc: 'Envía un piropo a alguien',
  usage: 'piropo [@usuario]',
  cooldown: 3,
  async run(m, { text, metadata }) {
    const target = m.mentionedJid?.[0] || resolveTargetJid(m, text)
    if (target) {
      return m.reply(
        `💌 *${config.botName}* — Piropo para ${mentionText(target, metadata)}\n\n${pickRandom(LINES)}`,
        { mentions: [target] }
      )
    }
    return m.reply(`💌 *${config.botName}* — Piropo\n\n${pickRandom(LINES)}`)
  }
}
