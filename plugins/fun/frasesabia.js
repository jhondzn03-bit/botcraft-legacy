import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'frasesabia',
  alias: [],
  category: 'fun',
  desc: 'Comando frasesabia',
  usage: 'frasesabia',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('frasesabia', m, ctx)
  }
}
