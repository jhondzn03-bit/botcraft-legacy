import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'readmore',
  alias: [],
  category: 'herramientas',
  desc: 'Comando readmore',
  usage: 'readmore',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('readmore', m, ctx)
  }
}
