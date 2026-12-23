import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'cmd18',
  alias: [],
  category: 'herramientas',
  desc: 'Comando cmd18',
  usage: 'cmd18',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('cmd18', m, ctx)
  }
}
