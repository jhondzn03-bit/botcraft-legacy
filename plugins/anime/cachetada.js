import { runAction } from '../../lib/actions.js'

export default {
  name: 'cachetada',
  alias: ["slap","bofetada","manotazo"],
  category: 'anime',
  desc: '👋 Cachetada — GIF animado (menciona o responde a alguien)',
  usage: 'cachetada [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('cachetada', m, ctx)
  }
}
