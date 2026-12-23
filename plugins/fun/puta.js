import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'puta',
  alias: [],
  category: 'fun',
  desc: 'Comando puta',
  usage: 'puta',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('puta', m, ctx)
  }
}
