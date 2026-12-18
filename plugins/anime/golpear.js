import { runAction } from '../../lib/actions.js'

export default {
  name: 'golpear',
  alias: ["punch","golpe","puñetazo"],
  category: 'anime',
  desc: '👊 Golpear — GIF animado (menciona o responde a alguien)',
  usage: 'golpear [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('golpear', m, ctx)
  }
}
