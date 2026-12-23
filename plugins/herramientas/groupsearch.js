import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'groupsearch',
  alias: [],
  category: 'herramientas',
  desc: 'Comando groupsearch',
  usage: 'groupsearch',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('groupsearch', m, ctx)
  }
}
