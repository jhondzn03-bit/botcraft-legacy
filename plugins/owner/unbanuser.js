import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'unbanuser',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: unbanuser',
  usage: 'unbanuser',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('unbanuser', m, ctx)
  }
}
