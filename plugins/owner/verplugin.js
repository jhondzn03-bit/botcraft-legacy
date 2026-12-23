import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'verplugin',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: verplugin',
  usage: 'verplugin',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('verplugin', m, ctx)
  }
}
