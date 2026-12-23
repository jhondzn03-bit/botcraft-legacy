import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'simi',
  alias: [],
  category: 'fun',
  desc: 'Comando simi',
  usage: 'simi',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('simi', m, ctx)
  }
}
