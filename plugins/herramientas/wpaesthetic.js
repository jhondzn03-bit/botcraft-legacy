import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'wpaesthetic',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpaesthetic',
  usage: 'wpaesthetic',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('wpaesthetic', m, ctx)
  }
}
