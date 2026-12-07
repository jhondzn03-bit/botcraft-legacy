import config from '../../config.js'

export default {
  name: 'setprefix',
  alias: ['prefix', 'prefijo'],
  category: 'owner',
  desc: 'Cambia los prefijos de los comandos',
  usage: 'setprefix <símbolos>',
  owner: true,
  cooldown: 3,
  async run(m, { text, prefix, db }) {
    if (!text) {
      return m.reply(
        `🔑 *Prefijos actuales*\n\n${config.prefix.map((item) => `• \`${item}\``).join('\n')}\n\nEjemplo: *#setprefix !#.*`
      )
    }
    const symbols = [...text.replace(/\s+/g, '')]
    if (!symbols.length || symbols.length > 5) {
      return m.reply('✏️ Envía entre 1 y 5 símbolos.\nEjemplo: *#setprefix !#*')
    }
    if (symbols.some((symbol) => /[a-zA-Z0-9]/.test(symbol))) {
      return m.reply('🚫 Los prefijos no pueden ser letras ni números.')
    }
    config.prefix = symbols
    db.data.settings.prefix = symbols
    await db.write()
    return m.reply(`✅ Prefijos actualizados: ${symbols.map((item) => `\`${item}\``).join(' ')}\n\nAhora usa ${symbols[0]}menu`)
  }
}
