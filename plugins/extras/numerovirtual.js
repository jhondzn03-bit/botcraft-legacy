const SITES = [
  ['sms24.me', 'https://sms24.me/en'],
  ['receive-smss.com', 'https://receive-smss.com'],
  ['smsreceivefree.com', 'https://smsreceivefree.com'],
  ['quackr.io', 'https://quackr.io'],
  ['temp-number.com', 'https://temp-number.com']
]

export default {
  name: 'numerovirtual',
  alias: ['numvirtual', 'numerostemporal', 'tempmail'],
  category: 'extras',
  desc: 'Lista webs para recibir SMS con números temporales gratis',
  usage: 'numerovirtual',
  cooldown: 5,
  async run(m) {
    const lines = SITES.map(([name, url], i) => `│˚.${i + 1}. *${name}*\n│˚.   ${url}`)
    return m.reply(
      [
        '╭─ ୨୧ 𝐄𝐱𝐭𝐫𝐚𝐬 ‹𝟹  ─ ─ ╮',
        '│˚.📱 Números virtuales gratis',
        ...lines,
        '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯',
        '',
        '⚠️ No uses estos números para cuentas importantes: son públicos.',
        '💡 Copia el número en la web y úsalo en la app que quieras verificar.'
      ].join('\n')
    )
  }
}
