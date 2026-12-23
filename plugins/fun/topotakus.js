import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'topotakus',
  alias: [],
  category: 'fun',
  desc: 'Comando topotakus',
  usage: 'topotakus',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('topotakus', m, ctx)
  }
}
