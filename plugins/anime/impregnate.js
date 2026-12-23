import { runAction } from '../../lib/actions.js'

export default {
  name: 'impregnate',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: impregnate',
  usage: 'impregnate [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('impregnate', m, ctx)
  }
}
