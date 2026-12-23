import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'libro',
  alias: [],
  category: 'descargas',
  desc: 'Comando libro',
  usage: 'libro',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('libro', m, ctx)
  }
}
