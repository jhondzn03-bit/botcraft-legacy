import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'getbio',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: getbio',
  usage: 'getbio',
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('getbio', m, ctx)
  }
}
