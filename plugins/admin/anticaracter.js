import { antiCommand } from '../../lib/anti.js'

export default {
  name: 'anticaracter',
  alias: [],
  category: 'admin',
  desc: 'Activa o desactiva anticaracter en este grupo',
  usage: 'anticaracter <on|off>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return antiCommand('anticaracter', m, ctx)
  }
}
