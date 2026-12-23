import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'birthdays',
  alias: [],
  category: 'fun',
  desc: 'Comando birthdays',
  usage: 'birthdays',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('birthdays', m, ctx)
  }
}
