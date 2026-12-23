import { runAction } from '../../lib/actions.js'

export default {
  name: 'dramatic',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: dramatic',
  usage: 'dramatic [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('dramatic', m, ctx)
  }
}
