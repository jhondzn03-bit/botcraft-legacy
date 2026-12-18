import { runAction } from '../../lib/actions.js'

export default {
  name: 'guiñar',
  alias: ["wink","guino"],
  category: 'anime',
  desc: '😉 Guiñar — GIF animado',
  usage: 'guiñar',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('guiñar', m, ctx)
  }
}
