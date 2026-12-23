import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'toplindos',
  alias: [],
  category: 'fun',
  desc: 'Comando toplindos',
  usage: 'toplindos',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('toplindos', m, ctx)
  }
}
