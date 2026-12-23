import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'msg',
  alias: [],
  category: 'fun',
  desc: 'Comando msg',
  usage: 'msg',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('msg', m, ctx)
  }
}
