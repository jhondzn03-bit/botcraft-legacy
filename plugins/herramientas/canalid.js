import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'canalid',
  alias: [],
  category: 'herramientas',
  desc: 'Comando canalid',
  usage: 'canalid',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('canalid', m, ctx)
  }
}
