import { runAction } from '../../lib/actions.js'

export default {
  name: 'clap',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: clap',
  usage: 'clap [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('clap', m, ctx)
  }
}
