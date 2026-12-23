import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'smooth',
  alias: [],
  category: 'herramientas',
  desc: 'Comando smooth',
  usage: 'smooth',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('smooth', m, ctx)
  }
}
