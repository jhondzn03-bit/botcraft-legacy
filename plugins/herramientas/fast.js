import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'fast',
  alias: [],
  category: 'herramientas',
  desc: 'Comando fast',
  usage: 'fast',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('fast', m, ctx)
  }
}
