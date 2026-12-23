import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'gpt',
  alias: [],
  category: 'herramientas',
  desc: 'Comando gpt',
  usage: 'gpt',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('gpt', m, ctx)
  }
}
