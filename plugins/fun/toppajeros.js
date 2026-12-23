import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'toppajeros',
  alias: [],
  category: 'fun',
  desc: 'Comando toppajeros',
  usage: 'toppajeros',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('toppajeros', m, ctx)
  }
}
