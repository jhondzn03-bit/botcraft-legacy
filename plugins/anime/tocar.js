import { runAction } from '../../lib/actions.js'

export default {
  name: 'tocar',
  alias: ["poke","pinchar"],
  category: 'anime',
  desc: '👉 Tocar — GIF animado (menciona o responde a alguien)',
  usage: 'tocar [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('tocar', m, ctx)
  }
}
