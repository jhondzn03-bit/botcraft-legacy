import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'blur',
  alias: [],
  category: 'herramientas',
  desc: 'Comando blur',
  usage: 'blur',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('blur', m, ctx)
  }
}
