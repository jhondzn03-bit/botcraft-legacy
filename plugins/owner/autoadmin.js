import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'autoadmin',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: autoadmin',
  usage: 'autoadmin',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('autoadmin', m, ctx)
  }
}
