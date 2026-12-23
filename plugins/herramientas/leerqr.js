import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'leerqr',
  alias: [],
  category: 'herramientas',
  desc: 'Comando leerqr',
  usage: 'leerqr',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('leerqr', m, ctx)
  }
}
