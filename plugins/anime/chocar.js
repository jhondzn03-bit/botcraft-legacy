import { runAction } from '../../lib/actions.js'

export default {
  name: 'chocar',
  alias: ["highfive","chocalas"],
  category: 'anime',
  desc: '🙌 Chocar — GIF animado (menciona o responde a alguien)',
  usage: 'chocar [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('chocar', m, ctx)
  }
}
