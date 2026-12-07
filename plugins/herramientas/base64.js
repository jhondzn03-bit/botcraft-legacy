import config from '../../config.js'

export default {
  name: 'base64',
  alias: ['b64'],
  category: 'herramientas',
  desc: 'Codifica o decodifica texto en Base64',
  usage: 'base64 encode <texto> | base64 decode <texto>',
  cooldown: 2,
  async run(m, { args, text }) {
    const [action, ...rest] = args
    const content = rest.join(' ')
    if (!action || !content) {
      return m.reply(
        `🔐 *Base64 — ${config.botName}*\n\n• base64 encode <texto>\n• base64 decode <texto>`
      )
    }
    if (action === 'encode' || action === 'codificar') {
      const output = Buffer.from(content, 'utf8').toString('base64')
      return m.reply(`🔐 *Codificado*\n\n${output}`)
    }
    if (action === 'decode' || action === 'decodificar') {
      const output = Buffer.from(content, 'base64').toString('utf8')
      if (!output || output.includes('\uFFFD')) throw new Error('El texto no es Base64 válido.')
      return m.reply(`🔓 *Decodificado*\n\n${output.slice(0, 3000)}`)
    }
    return m.reply('✏️ Usa *base64 encode* o *base64 decode*.')
  }
}
