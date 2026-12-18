import { runAction } from '../../lib/actions.js'

export default {
  name: 'besar',
  alias: ["kiss","beso","besos"],
  category: 'anime',
  desc: '💋 Besar — GIF animado (menciona o responde a alguien)',
  usage: 'besar [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('besar', m, ctx)
  }
}
