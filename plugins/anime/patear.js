import { runAction } from '../../lib/actions.js'

export default {
  name: 'patear',
  alias: ["patada"],
  category: 'anime',
  desc: '🦵 Patear — GIF animado (menciona o responde a alguien)',
  usage: 'patear [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('patear', m, ctx)
  }
}
