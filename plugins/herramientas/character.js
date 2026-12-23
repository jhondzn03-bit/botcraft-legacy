import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'character',
  alias: [],
  category: 'herramientas',
  desc: 'Comando character',
  usage: 'character',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('character', m, ctx)
  }
}
