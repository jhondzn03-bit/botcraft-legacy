import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'topparejas',
  alias: [],
  category: 'fun',
  desc: 'Comando topparejas',
  usage: 'topparejas',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('topparejas', m, ctx)
  }
}
