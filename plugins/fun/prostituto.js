import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'prostituto',
  alias: [],
  category: 'fun',
  desc: 'Comando prostituto',
  usage: 'prostituto',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('prostituto', m, ctx)
  }
}
