import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'chatgpt',
  alias: [],
  category: 'herramientas',
  desc: 'Comando chatgpt',
  usage: 'chatgpt',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('chatgpt', m, ctx)
  }
}
