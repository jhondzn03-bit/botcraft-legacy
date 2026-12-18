import config from '../../config.js'
import { reloadSubs, listSubs } from '../../lib/subbots.js'

export default {
  name: 'reloadsubbots',
  alias: ['reloadsubs', 'recargarsubbots', 'reconectarsubbots'],
  category: 'subbots',
  desc: 'Recarga y reconecta los subbots sin reiniciar el servidor',
  usage: 'reloadsubbots',
  owner: true,
  cooldown: 15,
  async run(m, { conn }) {
    const before = listSubs()
    if (!before.length) return m.reply('🤖 No hay subbots registrados para recargar.')

    await m.reply(`♻️ Recargando *${before.length}* subbot(s)...`)

    const result = await reloadSubs(conn)
    const lines = result.results.map((item) =>
      item.ok
        ? `✅ +${item.number} — ${item.connected ? 'conectado' : item.status}`
        : `❌ +${item.number} — ${item.error}`
    )

    return m.reply(
      [
        `♻️ *SUBBOTS RECARGADOS — ${config.botName}*`,
        '',
        ...lines,
        '',
        '_No se pidió ningún código nuevo: se usaron las sesiones guardadas._'
      ].join('\n')
    )
  }
}
