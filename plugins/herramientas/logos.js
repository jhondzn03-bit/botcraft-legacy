import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'logos',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logos',
  usage: 'logos',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('logos', m, ctx)
  }
}
