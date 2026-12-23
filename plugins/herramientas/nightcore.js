import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'nightcore',
  alias: [],
  category: 'herramientas',
  desc: 'Comando nightcore',
  usage: 'nightcore',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('nightcore', m, ctx)
  }
}
