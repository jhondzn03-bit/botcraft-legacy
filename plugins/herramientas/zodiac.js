import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'zodiac',
  alias: [],
  category: 'herramientas',
  desc: 'Comando zodiac',
  usage: 'zodiac',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('zodiac', m, ctx)
  }
}
