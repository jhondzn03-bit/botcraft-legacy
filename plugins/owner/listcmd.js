import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'listcmd',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: listcmd',
  usage: 'listcmd',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('listcmd', m, ctx)
  }
}
