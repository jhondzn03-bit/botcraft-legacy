import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'setbirth',
  alias: [],
  category: 'fun',
  desc: 'Comando setbirth',
  usage: 'setbirth',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('setbirth', m, ctx)
  }
}
