import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'bcgc2',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: bcgc2',
  usage: 'bcgc2',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('bcgc2', m, ctx)
  }
}
