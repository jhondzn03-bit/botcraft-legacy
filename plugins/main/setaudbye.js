import { extraMain } from '../../lib/extra-main.js'

export default {
  name: 'setaudbye',
  alias: [],
  category: 'main',
  desc: 'Comando principal: setaudbye',
  usage: 'setaudbye',
  cooldown: 3,
  async run(m, ctx) {
    return extraMain('setaudbye', m, ctx)
  }
}
