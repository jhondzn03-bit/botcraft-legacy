import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'tech',
  alias: [],
  category: 'herramientas',
  desc: 'Comando tech',
  usage: 'tech',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('tech', m, ctx)
  }
}
