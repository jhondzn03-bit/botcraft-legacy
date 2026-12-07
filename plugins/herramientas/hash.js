import crypto from 'node:crypto'
import config from '../../config.js'

export default {
  name: 'hash',
  alias: ['md5', 'sha256'],
  category: 'herramientas',
  desc: 'Calcula el hash de un texto (md5, sha1, sha256, sha512)',
  usage: 'hash <algoritmo> <texto>',
  cooldown: 2,
  async run(m, { args }) {
    const allowed = ['md5', 'sha1', 'sha256', 'sha512']
    const [first, ...rest] = args
    const algorithm = allowed.includes((first || '').toLowerCase()) ? first.toLowerCase() : 'sha256'
    const content = (allowed.includes((first || '').toLowerCase()) ? rest.join(' ') : args.join(' ')).trim()
    if (!content) return m.reply('🔑 Escribe el texto.\nEjemplo: *#hash sha256 hola mundo*')
    const digest = crypto.createHash(algorithm).update(content).digest('hex')
    return m.reply(`🔑 *${config.botName}* — ${algorithm.toUpperCase()}\n\n\`${digest}\``)
  }
}
