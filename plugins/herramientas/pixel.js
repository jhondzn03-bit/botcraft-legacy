import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'pixel',
  alias: [],
  category: 'herramientas',
  desc: 'Comando pixel',
  usage: 'pixel',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('pixel', m, ctx)
  }
}
