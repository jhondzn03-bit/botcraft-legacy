import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'cekreso',
  alias: [],
  category: 'herramientas',
  desc: 'Comando cekreso',
  usage: 'cekreso',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('cekreso', m, ctx)
  }
}
