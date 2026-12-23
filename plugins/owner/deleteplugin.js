import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'deleteplugin',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: deleteplugin',
  usage: 'deleteplugin',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('deleteplugin', m, ctx)
  }
}
