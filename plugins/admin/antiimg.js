import { antiCommand } from '../../lib/anti.js'

export default {
  name: 'antiimg',
  alias: [],
  category: 'admin',
  desc: 'Activa o desactiva antiimg en este grupo',
  usage: 'antiimg <on|off>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return antiCommand('antiimg', m, ctx)
  }
}
