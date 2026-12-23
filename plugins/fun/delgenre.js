import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'delgenre',
  alias: [],
  category: 'fun',
  desc: 'Comando delgenre',
  usage: 'delgenre',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('delgenre', m, ctx)
  }
}
