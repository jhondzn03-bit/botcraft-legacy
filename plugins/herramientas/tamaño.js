import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'tamaño',
  alias: [],
  category: 'herramientas',
  desc: 'Comando tamaño',
  usage: 'tamaño',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('tamaño', m, ctx)
  }
}
