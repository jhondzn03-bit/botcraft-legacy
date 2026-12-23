import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'ittsostupid',
  alias: [],
  category: 'herramientas',
  desc: 'Comando ittsostupid',
  usage: 'ittsostupid',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('ittsostupid', m, ctx)
  }
}
