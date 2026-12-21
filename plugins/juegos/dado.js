const da = [
  'https://tinyurl.com/gdd01',
  'https://tinyurl.com/gdd02',
  'https://tinyurl.com/gdd003',
  'https://tinyurl.com/gdd004',
  'https://tinyurl.com/gdd05',
  'https://tinyurl.com/gdd006'
]

function pickRandom(list) {
  return list[Math.floor(list.length * Math.random())]
}

export default {
  name: 'dado',
  alias: ['dado', 'dados'],
  category: 'juegos',
  desc: 'Lanza un dado y manda la imagen del resultado',
  usage: 'dado',
  cooldown: 3,
  async run(m, { conn }) {
    try {
      await conn.sendMessage(
        m.chat,
        { image: { url: pickRandom(da) }, caption: '' },
        { quoted: m.raw }
      )
    } catch {
      await m.reply('🎲 No pude enviar el dado. Intenta de nuevo.')
    }
  }
}