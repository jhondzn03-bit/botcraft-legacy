import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'setfav',
  alias: [],
  category: 'fun',
  desc: 'Comando setfav',
  usage: 'setfav',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('setfav', m, ctx)
  }
}
