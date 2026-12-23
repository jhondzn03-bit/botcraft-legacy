import { antiCommand } from '../../lib/anti.js'

export default {
  name: 'antipalabra',
  alias: [],
  category: 'admin',
  desc: 'Activa o desactiva antipalabra en este grupo',
  usage: 'antipalabra <on|off>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return antiCommand('antipalabra', m, ctx)
  }
}
