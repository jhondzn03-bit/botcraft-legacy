import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'getcaption',
  alias: [],
  category: 'herramientas',
  desc: 'Comando getcaption',
  usage: 'getcaption',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('getcaption', m, ctx)
  }
}
