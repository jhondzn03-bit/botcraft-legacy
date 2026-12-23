import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'rata',
  alias: [],
  category: 'fun',
  desc: 'Comando rata',
  usage: 'rata',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('rata', m, ctx)
  }
}
