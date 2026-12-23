import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'cosplayer',
  alias: [],
  category: 'herramientas',
  desc: 'Comando cosplayer',
  usage: 'cosplayer',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('cosplayer', m, ctx)
  }
}
