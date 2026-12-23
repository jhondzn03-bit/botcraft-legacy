import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'timevn',
  alias: [],
  category: 'herramientas',
  desc: 'Comando timevn',
  usage: 'timevn',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('timevn', m, ctx)
  }
}
