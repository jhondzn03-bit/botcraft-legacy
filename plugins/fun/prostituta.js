import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'prostituta',
  alias: [],
  category: 'fun',
  desc: 'Comando prostituta',
  usage: 'prostituta',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('prostituta', m, ctx)
  }
}
