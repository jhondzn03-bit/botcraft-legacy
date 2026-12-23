import { runAction } from '../../lib/actions.js'

export default {
  name: 'comfort',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: comfort',
  usage: 'comfort [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('comfort', m, ctx)
  }
}
