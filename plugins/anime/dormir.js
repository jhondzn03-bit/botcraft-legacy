import { runAction } from '../../lib/actions.js'

export default {
  name: 'dormir',
  alias: ["sleep","dormido"],
  category: 'anime',
  desc: '😴 Dormir — GIF animado',
  usage: 'dormir',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('dormir', m, ctx)
  }
}
