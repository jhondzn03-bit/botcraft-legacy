import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'hacker',
  alias: [],
  category: 'herramientas',
  desc: 'Comando hacker',
  usage: 'hacker',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('hacker', m, ctx)
  }
}
