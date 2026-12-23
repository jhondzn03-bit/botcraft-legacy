import { runAction } from '../../lib/actions.js'

export default {
  name: 'scared',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: scared',
  usage: 'scared [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('scared', m, ctx)
  }
}
