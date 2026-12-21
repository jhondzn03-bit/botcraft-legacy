import { runAction } from '../../lib/actions.js'

export default {
  name: 'gay',
  alias: ['lesbiana', 'triste', 'matar', 'cafe'],
  category: 'juegos',
  desc: 'Acciones de juegos con GIF: gay, lesbiana, triste, matar y cafe',
  usage: 'gay [@usuario] | lesbiana [@usuario] | triste | matar [@usuario] | cafe',
  cooldown: 4,
  async run(m, ctx) {
    return runAction(ctx.command, m, ctx)
  }
}
