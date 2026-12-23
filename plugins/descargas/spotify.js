import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'spotify',
  alias: [],
  category: 'descargas',
  desc: 'Comando spotify',
  usage: 'spotify',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('spotify', m, ctx)
  }
}
