import { runAction } from '../../lib/actions.js'

export default {
  name: 'walk',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: walk',
  usage: 'walk [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('walk', m, ctx)
  }
}
