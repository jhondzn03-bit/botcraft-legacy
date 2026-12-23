import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'minecraft',
  alias: [],
  category: 'herramientas',
  desc: 'Comando minecraft',
  usage: 'minecraft',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('minecraft', m, ctx)
  }
}
