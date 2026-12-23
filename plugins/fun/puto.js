import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'puto',
  alias: [],
  category: 'fun',
  desc: 'Comando puto',
  usage: 'puto',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('puto', m, ctx)
  }
}
