import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'wall',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wall',
  usage: 'wall',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('wall', m, ctx)
  }
}
