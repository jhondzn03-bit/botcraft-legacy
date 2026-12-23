import { runAction } from '../../lib/actions.js'

export default {
  name: 'bath',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: bath',
  usage: 'bath [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('bath', m, ctx)
  }
}
