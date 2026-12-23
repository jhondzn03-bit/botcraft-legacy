import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'style',
  alias: [],
  category: 'herramientas',
  desc: 'Comando style',
  usage: 'style',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('style', m, ctx)
  }
}
