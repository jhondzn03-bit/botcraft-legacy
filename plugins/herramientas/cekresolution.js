import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'cekresolution',
  alias: [],
  category: 'herramientas',
  desc: 'Comando cekresolution',
  usage: 'cekresolution',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('cekresolution', m, ctx)
  }
}
