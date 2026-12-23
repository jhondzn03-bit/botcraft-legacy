import { extraMain } from '../../lib/extra-main.js'

export default {
  name: 'script',
  alias: [],
  category: 'main',
  desc: 'Comando principal: script',
  usage: 'script',
  cooldown: 3,
  async run(m, ctx) {
    return extraMain('script', m, ctx)
  }
}
