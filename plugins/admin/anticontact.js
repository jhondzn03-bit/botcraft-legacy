import { antiCommand } from '../../lib/anti.js'

export default {
  name: 'anticontact',
  alias: [],
  category: 'admin',
  desc: 'Activa o desactiva anticontact en este grupo',
  usage: 'anticontact <on|off>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return antiCommand('anticontact', m, ctx)
  }
}
