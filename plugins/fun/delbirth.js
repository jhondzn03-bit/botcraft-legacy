import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'delbirth',
  alias: [],
  category: 'fun',
  desc: 'Comando delbirth',
  usage: 'delbirth',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('delbirth', m, ctx)
  }
}
