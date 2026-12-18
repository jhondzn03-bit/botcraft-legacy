import { runAction } from '../../lib/actions.js'

export default {
  name: 'morder',
  alias: ["bite","mordida"],
  category: 'anime',
  desc: '😋 Morder — GIF animado (menciona o responde a alguien)',
  usage: 'morder [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('morder', m, ctx)
  }
}
