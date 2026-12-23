import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'bot',
  alias: [],
  category: 'herramientas',
  desc: 'Comando bot',
  usage: 'bot',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('bot', m, ctx)
  }
}
