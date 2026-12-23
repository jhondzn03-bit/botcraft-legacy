import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'space',
  alias: [],
  category: 'herramientas',
  desc: 'Comando space',
  usage: 'space',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('space', m, ctx)
  }
}
