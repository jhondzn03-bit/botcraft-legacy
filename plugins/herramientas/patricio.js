import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'patricio',
  alias: [],
  category: 'herramientas',
  desc: 'Comando patricio',
  usage: 'patricio',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('patricio', m, ctx)
  }
}
