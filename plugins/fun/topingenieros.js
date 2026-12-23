import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'topingenieros',
  alias: [],
  category: 'fun',
  desc: 'Comando topingenieros',
  usage: 'topingenieros',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('topingenieros', m, ctx)
  }
}
