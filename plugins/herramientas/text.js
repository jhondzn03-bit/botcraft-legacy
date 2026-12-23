import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'text',
  alias: [],
  category: 'herramientas',
  desc: 'Comando text',
  usage: 'text',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('text', m, ctx)
  }
}
