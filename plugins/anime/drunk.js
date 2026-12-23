import { runAction } from '../../lib/actions.js'

export default {
  name: 'drunk',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: drunk',
  usage: 'drunk [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('drunk', m, ctx)
  }
}
