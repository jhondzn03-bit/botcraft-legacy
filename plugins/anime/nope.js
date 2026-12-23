import { runAction } from '../../lib/actions.js'

export default {
  name: 'nope',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: nope',
  usage: 'nope [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('nope', m, ctx)
  }
}
