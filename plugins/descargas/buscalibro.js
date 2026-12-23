import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'buscalibro',
  alias: [],
  category: 'descargas',
  desc: 'Comando buscalibro',
  usage: 'buscalibro',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('buscalibro', m, ctx)
  }
}
