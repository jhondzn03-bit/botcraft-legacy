import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'linkslist',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: linkslist',
  usage: 'linkslist',
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('linkslist', m, ctx)
  }
}
