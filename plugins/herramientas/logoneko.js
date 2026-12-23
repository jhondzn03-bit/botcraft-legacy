import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'logoneko',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logoneko',
  usage: 'logoneko',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('logoneko', m, ctx)
  }
}
