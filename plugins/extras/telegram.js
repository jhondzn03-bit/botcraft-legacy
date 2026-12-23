import config from '../../config.js'

export default {
  name: 'telegram',
  alias: ['numtelegram', 'numerotelegram', 'tgnumber'],
  category: 'extras',
  desc: 'Muestra el enlace del bot de Telegram para números virtuales y SMS',
  usage: 'telegram',
  cooldown: 3,
  async run(m, ctx = {}) {
    const lines = [
      '╭─ ୨୧ 𝐍ú𝐦𝐞𝐫𝐨𝐬 𝐓𝐞𝐥𝐞𝐠𝐫𝐚𝐦 ‹𝟹  ─ ─ ╮',
      '│˚.📱 Bot de Telegram para números virtuales',
      '│˚.🔗 https://t.me/Online_Number_Bot?start=8439559534',
      '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯',
      '',
      '💡 Abre el enlace en Telegram y presiona "Start".',
      '📩 Ahí recibes números y SMS (OTP) de forma gratuita.',
      '⚠️ Los SMS son públicos: no uses el número para cuentas importantes.'
    ]
    return m.reply(lines.join('\n'))
  }
}
