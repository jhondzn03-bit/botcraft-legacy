import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'tinyurl',
  alias: [],
  category: 'herramientas',
  desc: 'Comando tinyurl',
  usage: 'tinyurl',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('tinyurl', m, ctx)
  }
}
