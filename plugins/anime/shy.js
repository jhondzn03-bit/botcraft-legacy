import { runAction } from '../../lib/actions.js'

export default {
  name: 'shy',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: shy',
  usage: 'shy [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('shy', m, ctx)
  }
}
