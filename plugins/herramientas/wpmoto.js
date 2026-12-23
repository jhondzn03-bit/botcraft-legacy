import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'wpmoto',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpmoto',
  usage: 'wpmoto',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('wpmoto', m, ctx)
  }
}
