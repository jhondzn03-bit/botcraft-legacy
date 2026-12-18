import { runAction } from '../../lib/actions.js'

export default {
  name: 'acurrucarse',
  alias: ["cuddle","acurrucar"],
  category: 'anime',
  desc: '🥰 Acurrucarse — GIF animado (menciona o responde a alguien)',
  usage: 'acurrucarse [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('acurrucarse', m, ctx)
  }
}
