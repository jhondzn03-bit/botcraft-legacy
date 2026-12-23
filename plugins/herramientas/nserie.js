import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'nserie',
  alias: [],
  category: 'herramientas',
  desc: 'Comando nserie',
  usage: 'nserie',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('nserie', m, ctx)
  }
}
