import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'google',
  alias: [],
  category: 'herramientas',
  desc: 'Comando google',
  usage: 'google',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('google', m, ctx)
  }
}
