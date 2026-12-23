import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'earrape',
  alias: [],
  category: 'herramientas',
  desc: 'Comando earrape',
  usage: 'earrape',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('earrape', m, ctx)
  }
}
