import { runAction } from '../../lib/actions.js'

export default {
  name: 'acariciar',
  alias: ["pat","caricia","mimo","mimos"],
  category: 'anime',
  desc: '🫶 Acariciar — GIF animado (menciona o responde a alguien)',
  usage: 'acariciar [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('acariciar', m, ctx)
  }
}
