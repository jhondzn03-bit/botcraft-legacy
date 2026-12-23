import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'modlatest',
  alias: [],
  category: 'herramientas',
  desc: 'Busca los APK mod más recientes en Aptoide',
  usage: 'modlatest <app>',
  cooldown: 6,
  async run(m, ctx) {
    return extraDownloads('dlmodlatest', m, ctx)
  }
}
