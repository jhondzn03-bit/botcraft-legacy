import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'replugin',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: replugin',
  usage: 'replugin',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('replugin', m, ctx)
  }
}
