import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'logochristmas',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logochristmas',
  usage: 'logochristmas',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('logochristmas', m, ctx)
  }
}
