import config from '../../config.js'
import { getJson } from '../../lib/functions.js'

export default {
  name: 'clima',
  alias: ['weather', 'tiempo'],
  category: 'herramientas',
  desc: 'Muestra el clima actual de una ciudad',
  usage: 'clima <ciudad>',
  cooldown: 8,
  async run(m, { text }) {
    if (!text) return m.reply('🌤️ Escribe la ciudad.\nEjemplo: *#clima San Salvador*')
    const data = await getJson(`https://wttr.in/${encodeURIComponent(text)}?format=j1&lang=es`, {
      timeout: 25000
    })
    const current = data?.current_condition?.[0]
    if (!current) return m.reply('🔎 No encontré esa ciudad.')

    const area = data.nearest_area?.[0]
    const place = [
      area?.areaName?.[0]?.value,
      area?.region?.[0]?.value,
      area?.country?.[0]?.value
    ]
      .filter(Boolean)
      .join(', ')

    return m.reply(
      [
        `🌤️ *CLIMA — ${config.botName}*`,
        '',
        `📍 *Lugar*: ${place || text}`,
        `🌡️ *Temperatura*: ${current.temp_C} °C (sensación ${current.FeelsLikeC} °C)`,
        `☁️ *Estado*: ${current.lang_es?.[0]?.value || current.weatherDesc?.[0]?.value || '-'}`,
        `💧 *Humedad*: ${current.humidity}%`,
        `💨 *Viento*: ${current.windspeedKmph} km/h`,
        `👁️ *Visibilidad*: ${current.visibility} km`
      ].join('\n')
    )
  }
}
