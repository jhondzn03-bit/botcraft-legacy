import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'wpmontaña',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpmontaña',
  usage: 'wpmontaña',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('wpmontaña', m, ctx)
  }
}
