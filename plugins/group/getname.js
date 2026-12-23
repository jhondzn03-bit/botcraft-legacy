import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'getname',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: getname',
  usage: 'getname',
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('getname', m, ctx)
  }
}
