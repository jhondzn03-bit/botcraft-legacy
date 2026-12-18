import { runAction } from '../../lib/actions.js'

export default {
  name: 'saludar',
  alias: ["wave","hola"],
  category: 'anime',
  desc: '👋 Saludar — GIF animado',
  usage: 'saludar',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('saludar', m, ctx)
  }
}
