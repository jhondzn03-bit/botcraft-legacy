import config from '../../config.js'
import { getJson } from '../../lib/functions.js'

export default {
  name: 'ip',
  alias: ['iplookup'],
  category: 'herramientas',
  desc: 'Muestra información de una dirección IP',
  usage: 'ip 8.8.8.8',
  cooldown: 4,
  async run(m, { text }) {
    const query = (text || '').trim() || '8.8.8.8'
    const data = await getJson(
      `http://ip-api.com/json/${encodeURIComponent(query)}?fields=status,message,query,country,regionName,city,isp,org,timezone`,
      { timeout: 20000 }
    )
    if (data?.status !== 'success') return m.reply(`❌ No pude consultar esa IP: ${data?.message || 'sin datos'}`)
    return m.reply(
      [
        `🌐 *IP — ${config.botName}*`,
        '',
        `📍 *IP*: ${data.query}`,
        `🏳️ *País*: ${data.country}`,
        `🗺️ *Región*: ${data.regionName}`,
        `🏙️ *Ciudad*: ${data.city}`,
        `📡 *ISP*: ${data.isp}`,
        `🏢 *Org*: ${data.org || '-'}`,
        `🕐 *Zona*: ${data.timezone}`
      ].join('\n')
    )
  }
}
