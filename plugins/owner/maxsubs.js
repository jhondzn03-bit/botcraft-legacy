import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'maxsubs',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: maxsubs',
  usage: 'maxsubs',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('maxsubs', m, ctx)
  }
}
