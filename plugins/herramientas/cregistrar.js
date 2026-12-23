import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'cregistrar',
  alias: [],
  category: 'herramientas',
  desc: 'Comando cregistrar',
  usage: 'cregistrar',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('cregistrar', m, ctx)
  }
}
