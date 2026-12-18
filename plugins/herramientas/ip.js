import config from '../../config.js'
import { getJson } from '../../lib/functions.js'

const lookupIpApi = async (query) => {
  const data = await getJson(
    `http://ip-api.com/json/${encodeURIComponent(query)}?fields=status,message,query,country,regionName,city,isp,org,timezone`,
    { timeout: 20000 }
  )
  if (data?.status !== 'success') return null
  return {
    query: data.query,
    country: data.country,
    region: data.regionName,
    city: data.city,
    isp: data.isp,
    org: data.org,
    timezone: data.timezone
  }
}

const lookupIpInfo = async (query) => {
  const info = await getJson(`https://ipinfo.io/${encodeURIComponent(query)}/json`, { timeout: 20000 })
  if (!info?.ip) return null
  return {
    query: info.ip,
    country: info.country,
    region: info.region,
    city: info.city,
    isp: info.org,
    org: info.org,
    timezone: info.timezone
  }
}

export default {
  name: 'ip',
  alias: ['iplookup'],
  category: 'herramientas',
  desc: 'Muestra información de una dirección IP',
  usage: 'ip 8.8.8.8',
  cooldown: 4,
  async run(m, { text }) {
    const query = (text || '').trim().replace(/^@/, '') || '8.8.8.8'

    let data = null
    for (const lookup of [lookupIpApi, lookupIpInfo]) {
      try {
        data = await lookup(query)
      } catch {
        data = null
      }
      if (data) break
    }

    if (!data) return m.reply('❌ No pude consultar esa IP. Revisa el número o intenta de nuevo en unos segundos.')
    return m.reply(
      [
        `🌐 *IP — ${config.botName}*`,
        '',
        `📍 *IP*: ${data.query || query}`,
        `🏳️ *País*: ${data.country || '-'}`,
        `🗺️ *Región*: ${data.region || '-'}`,
        `🏙️ *Ciudad*: ${data.city || '-'}`,
        `📡 *ISP*: ${data.isp || '-'}`,
        `🏢 *Org*: ${data.org || '-'}`,
        `🕐 *Zona*: ${data.timezone || '-'}`
      ].join('\n')
    )
  }
}
