import { extraMain } from '../../lib/extra-main.js'

export default {
  name: 'setaudwel',
  alias: [],
  category: 'main',
  desc: 'Comando principal: setaudwel',
  usage: 'setaudwel',
  cooldown: 3,
  async run(m, ctx) {
    return extraMain('setaudwel', m, ctx)
  }
}
