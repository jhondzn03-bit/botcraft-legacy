import { runAction } from '../../lib/actions.js'

export default {
  name: 'tickle',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: tickle',
  usage: 'tickle [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('tickle', m, ctx)
  }
}
