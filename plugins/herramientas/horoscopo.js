import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'horoscopo',
  alias: [],
  category: 'herramientas',
  desc: 'Comando horoscopo',
  usage: 'horoscopo',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('horoscopo', m, ctx)
  }
}
