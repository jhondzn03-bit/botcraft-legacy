import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'ofuscar',
  alias: [],
  category: 'herramientas',
  desc: 'Comando ofuscar',
  usage: 'ofuscar',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('ofuscar', m, ctx)
  }
}
