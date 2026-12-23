import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'nameplugins',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: nameplugins',
  usage: 'nameplugins',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('nameplugins', m, ctx)
  }
}
