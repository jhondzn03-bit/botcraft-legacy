import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'tovn',
  alias: [],
  category: 'herramientas',
  desc: 'Comando tovn',
  usage: 'tovn',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('tovn', m, ctx)
  }
}
