import { extraMain } from '../../lib/extra-main.js'

export default {
  name: 'noticias',
  alias: [],
  category: 'main',
  desc: 'Comando principal: noticias',
  usage: 'noticias',
  cooldown: 3,
  async run(m, ctx) {
    return extraMain('noticias', m, ctx)
  }
}
