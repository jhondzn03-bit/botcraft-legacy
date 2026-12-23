import { antiCommand } from '../../lib/anti.js'

export default {
  name: 'antiprefijo',
  alias: [],
  category: 'admin',
  desc: 'Activa o desactiva antiprefijo en este grupo',
  usage: 'antiprefijo <on|off>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return antiCommand('antiprefijo', m, ctx)
  }
}
