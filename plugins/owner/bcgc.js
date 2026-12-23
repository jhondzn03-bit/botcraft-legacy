import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'bcgc',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: bcgc',
  usage: 'bcgc',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('bcgc', m, ctx)
  }
}
