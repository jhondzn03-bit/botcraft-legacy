import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'callgp',
  alias: [],
  category: 'herramientas',
  desc: 'Comando callgp',
  usage: 'callgp',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('callgp', m, ctx)
  }
}
