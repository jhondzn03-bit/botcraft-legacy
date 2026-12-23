import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'openai',
  alias: [],
  category: 'herramientas',
  desc: 'Comando openai',
  usage: 'openai',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('openai', m, ctx)
  }
}
