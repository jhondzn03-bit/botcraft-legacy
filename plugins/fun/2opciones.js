import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: '2opciones',
  alias: [],
  category: 'fun',
  desc: 'Comando 2opciones',
  usage: '2opciones',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('2opciones', m, ctx)
  }
}
