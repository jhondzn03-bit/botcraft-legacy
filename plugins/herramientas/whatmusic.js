import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'whatmusic',
  alias: [],
  category: 'herramientas',
  desc: 'Comando whatmusic',
  usage: 'whatmusic',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('whatmusic', m, ctx)
  }
}
