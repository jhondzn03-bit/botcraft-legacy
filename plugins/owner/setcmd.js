import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'setcmd',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: setcmd',
  usage: 'setcmd',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('setcmd', m, ctx)
  }
}
