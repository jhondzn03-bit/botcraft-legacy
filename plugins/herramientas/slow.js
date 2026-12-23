import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'slow',
  alias: [],
  category: 'herramientas',
  desc: 'Comando slow',
  usage: 'slow',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('slow', m, ctx)
  }
}
