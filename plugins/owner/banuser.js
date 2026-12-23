import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'banuser',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: banuser',
  usage: 'banuser',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('banuser', m, ctx)
  }
}
