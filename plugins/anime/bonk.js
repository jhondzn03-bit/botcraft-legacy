import { runAction } from '../../lib/actions.js'

export default {
  name: 'bonk',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: bonk',
  usage: 'bonk [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('bonk', m, ctx)
  }
}
