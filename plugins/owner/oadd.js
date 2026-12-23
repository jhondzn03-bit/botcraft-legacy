import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'oadd',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: oadd',
  usage: 'oadd',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('oadd', m, ctx)
  }
}
