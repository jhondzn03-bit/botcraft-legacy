import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'blown',
  alias: [],
  category: 'herramientas',
  desc: 'Comando blown',
  usage: 'blown',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('blown', m, ctx)
  }
}
