import { antiCommand } from '../../lib/anti.js'

export default {
  name: 'antidocument',
  alias: [],
  category: 'admin',
  desc: 'Activa o desactiva antidocument en este grupo',
  usage: 'antidocument <on|off>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return antiCommand('antidocument', m, ctx)
  }
}
