import { antiCommand } from '../../lib/anti.js'

export default {
  name: 'antimention',
  alias: [],
  category: 'admin',
  desc: 'Activa o desactiva antimention en este grupo',
  usage: 'antimention <on|off>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return antiCommand('antimention', m, ctx)
  }
}
