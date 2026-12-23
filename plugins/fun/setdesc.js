import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'setdesc',
  alias: [],
  category: 'fun',
  desc: 'Comando setdesc',
  usage: 'setdesc',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('setdesc', m, ctx)
  }
}
