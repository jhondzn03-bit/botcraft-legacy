import { runAction } from '../../lib/actions.js'

export default {
  name: 'sonrojarse',
  alias: ["blush","sonrojar","sonrojo"],
  category: 'anime',
  desc: '😳 Sonrojarse — GIF animado',
  usage: 'sonrojarse',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('sonrojarse', m, ctx)
  }
}
