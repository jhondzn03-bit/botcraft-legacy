import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'phmaker',
  alias: [],
  category: 'herramientas',
  desc: 'Comando phmaker',
  usage: 'phmaker',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('phmaker', m, ctx)
  }
}
