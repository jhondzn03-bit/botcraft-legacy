import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'listjadibot',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: listjadibot',
  usage: 'listjadibot',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('listjadibot', m, ctx)
  }
}
