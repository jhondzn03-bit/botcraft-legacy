import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'logosad',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logosad',
  usage: 'logosad',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('logosad', m, ctx)
  }
}
