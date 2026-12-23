import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'nowa',
  alias: [],
  category: 'herramientas',
  desc: 'Comando nowa',
  usage: 'nowa',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('nowa', m, ctx)
  }
}
