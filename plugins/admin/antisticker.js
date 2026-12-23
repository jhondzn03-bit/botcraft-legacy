import { antiCommand } from '../../lib/anti.js'

export default {
  name: 'antisticker',
  alias: [],
  category: 'admin',
  desc: 'Activa o desactiva antisticker en este grupo',
  usage: 'antisticker <on|off>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return antiCommand('antisticker', m, ctx)
  }
}
