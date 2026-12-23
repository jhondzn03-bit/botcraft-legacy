import { runAction } from '../../lib/actions.js'

export default {
  name: 'jump',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: jump',
  usage: 'jump [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('jump', m, ctx)
  }
}
