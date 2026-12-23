import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'speed',
  alias: [],
  category: 'herramientas',
  desc: 'Comando speed',
  usage: 'speed',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('speed', m, ctx)
  }
}
