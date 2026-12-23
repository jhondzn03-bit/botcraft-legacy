import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'lisapresenta',
  alias: [],
  category: 'herramientas',
  desc: 'Comando lisapresenta',
  usage: 'lisapresenta',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('lisapresenta', m, ctx)
  }
}
