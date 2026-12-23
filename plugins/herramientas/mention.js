import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'mention',
  alias: [],
  category: 'herramientas',
  desc: 'Comando mention',
  usage: 'mention',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('mention', m, ctx)
  }
}
