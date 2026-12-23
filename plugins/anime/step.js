import { runAction } from '../../lib/actions.js'

export default {
  name: 'step',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: step',
  usage: 'step [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('step', m, ctx)
  }
}
