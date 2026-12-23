import { antiCommand } from '../../lib/anti.js'

export default {
  name: 'antiaudio',
  alias: [],
  category: 'admin',
  desc: 'Activa o desactiva antiaudio en este grupo',
  usage: 'antiaudio <on|off>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return antiCommand('antiaudio', m, ctx)
  }
}
