import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'technology',
  alias: [],
  category: 'herramientas',
  desc: 'Comando technology',
  usage: 'technology',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('technology', m, ctx)
  }
}
