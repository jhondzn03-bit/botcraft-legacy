import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'githubsearch',
  alias: [],
  category: 'herramientas',
  desc: 'Comando githubsearch',
  usage: 'githubsearch',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('githubsearch', m, ctx)
  }
}
