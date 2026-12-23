import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'setgenre',
  alias: [],
  category: 'fun',
  desc: 'Comando setgenre',
  usage: 'setgenre',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('setgenre', m, ctx)
  }
}
