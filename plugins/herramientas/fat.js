import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'fat',
  alias: [],
  category: 'herramientas',
  desc: 'Comando fat',
  usage: 'fat',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('fat', m, ctx)
  }
}
