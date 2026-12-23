import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'logorem',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logorem',
  usage: 'logorem',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('logorem', m, ctx)
  }
}
