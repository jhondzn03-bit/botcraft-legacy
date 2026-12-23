import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'o-',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: o-',
  usage: 'o-',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('o-', m, ctx)
  }
}
