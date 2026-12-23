import { antiCommand } from '../../lib/anti.js'

export default {
  name: 'antivideo',
  alias: [],
  category: 'admin',
  desc: 'Activa o desactiva antivideo en este grupo',
  usage: 'antivideo <on|off>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return antiCommand('antivideo', m, ctx)
  }
}
