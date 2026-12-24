import config from '../../config.js'
import { formatBytes, formatDuration, formatNumber, getUptime } from '../../lib/functions.js'
import { getVisiblePlugins } from '../../lib/plugins.js'

export default {
  name: 'info',
  alias: ['botinfo', 'estado'],
  category: 'main',
  desc: 'Muestra la información y el estado de CUERVO GÉMINIS BOT 🌑 (Cuervo Géminis)',
  usage: 'info',
  cooldown: 3,
  async run(m, { conn, prefix, db }) {
    const memory = process.memoryUsage()
    const user = conn.user || {}
    const number = String(user.id || '').split('@')[0].split(':')[0]
    const stats = db.data.stats || { messages: 0, commands: 0 }
    const text = [
      `╭${'═'.repeat(24)}╮`,
      `┃  ${config.headerEmoji}  *${config.botName}*`,
      `┃  ⚡ v${config.version}`,
      `╰${'═'.repeat(24)}╯`,
      '',
      `👤 *Cuenta*     : ${user.name || 'CUERVO GÉMINIS BOT 🌑'}`,
      '🐦‍⬛ *Mundo*      : Cuervo Géminis',
      `📱 *Número*     : +${number || '-'}`,
      `📦 *Comandos*   : ${getVisiblePlugins().length}`,
      `🔑 *Prefijos*   : ${config.prefix.join(' ')}`,
      `⏱️ *Uptime*     : ${getUptime()}`,
      `💾 *Memoria*    : ${formatBytes(memory.rss)}`,
      `🟢 *Node*       : ${process.version}`,
      `📨 *Mensajes*   : ${formatNumber(stats.messages)}`,
      `⚡ *Ejecutados* : ${formatNumber(stats.commands)}`,
      `🗄️ *Base datos*: ${formatBytes(JSON.stringify(db.data).length)}`,
      `🔐 *Sesión*     : ./${config.sessionDir}`,
      '',
      `👑 *Propietario*: +${config.owners[0]?.number || '-'}`,
      '',
      `${config.headerEmoji} *${config.botName}* • 🐦‍⬛ Cuervo Géminis • ${formatDuration(process.uptime())} en línea`
    ].join('\n')
    await m.reply(text)
  }
}
