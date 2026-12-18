import { runAction } from '../../lib/actions.js'

export default {
  name: 'abrazar',
  alias: ["hug","abrazo","abrazos"],
  category: 'anime',
  desc: '🤗 Abrazar — GIF animado (menciona o responde a alguien)',
  usage: 'abrazar [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('abrazar', m, ctx)
  }
}
