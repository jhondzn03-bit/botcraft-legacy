import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'bass',
  alias: [],
  category: 'herramientas',
  desc: 'Comando bass',
  usage: 'bass',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('bass', m, ctx)
  }
}
