import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'delcmd',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: delcmd',
  usage: 'delcmd',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('delcmd', m, ctx)
  }
}
