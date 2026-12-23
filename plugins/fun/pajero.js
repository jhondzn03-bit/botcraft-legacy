import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'pajero',
  alias: [],
  category: 'fun',
  desc: 'Comando pajero',
  usage: 'pajero',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('pajero', m, ctx)
  }
}
