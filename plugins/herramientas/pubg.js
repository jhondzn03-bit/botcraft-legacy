import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'pubg',
  alias: [],
  category: 'herramientas',
  desc: 'Comando pubg',
  usage: 'pubg',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('pubg', m, ctx)
  }
}
