import config from '../../config.js'

const OPTIONS = ['piedra', 'papel', 'tijera']
const BEATS = { piedra: 'tijera', papel: 'piedra', tijera: 'papel' }

export default {
  name: 'rps',
  alias: ['ppt', 'piedrapapelotijera'],
  category: 'juegos',
  desc: 'Juega piedra, papel o tijera contra el bot',
  usage: 'rps piedra|papel|tijera',
  cooldown: 2,
  async run(m, { args }) {
    const play = (args[0] || '').toLowerCase()
    if (!OPTIONS.includes(play)) {
      return m.reply(`✊ *Piedra, papel o tijera — ${config.botName}*\n\nElige: *#rps piedra*, *#rps papel* o *#rps tijera*`)
    }
    const bot = OPTIONS[Math.floor(Math.random() * OPTIONS.length)]
    const emoji = { piedra: '✊', papel: '✋', tijera: '✌️' }
    let result
    if (play === bot) result = '🤝 *Empate*'
    else if (BEATS[play] === bot) result = '🎉 *¡Ganaste!*'
    else result = '😅 *Ganó el bot*'

    return m.reply(
      [
        `🎮 *${config.botName}* — Piedra, papel o tijera`,
        '',
        `👤 Tú : ${emoji[play]} ${play}`,
        `🤖 Bot: ${emoji[bot]} ${bot}`,
        '',
        result
      ].join('\n')
    )
  }
}
