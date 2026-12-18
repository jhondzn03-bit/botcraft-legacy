import config from '../../config.js'
import { getJson } from '../../lib/functions.js'

const WEATHER_CODES = {
  0: 'Despejado',
  1: 'Mayormente despejado',
  2: 'Parcialmente nublado',
  3: 'Nublado',
  45: 'Niebla',
  48: 'Niebla helada',
  51: 'Llovizna ligera',
  53: 'Llovizna',
  55: 'Llovizna fuerte',
  61: 'Lluvia ligera',
  63: 'Lluvia',
  65: 'Lluvia fuerte',
  71: 'Nieve ligera',
  73: 'Nieve',
  75: 'Nieve fuerte',
  80: 'Chubascos ligeros',
  81: 'Chubascos',
  82: 'Chubascos fuertes',
  95: 'Tormenta',
  96: 'Tormenta con granizo',
  99: 'Tormenta fuerte con granizo'
}

const wttrIn = async (city) => {
  const data = await getJson(`https://wttr.in/${encodeURIComponent(city)}?format=j1&lang=es`, {
    timeout: 25000
  })
  const current = data?.current_condition?.[0]
  if (!current) return null
  const area = data.nearest_area?.[0]
  const place = [area?.areaName?.[0]?.value, area?.region?.[0]?.value, area?.country?.[0]?.value]
    .filter(Boolean)
    .join(', ')
  return [
    `🌤️ *CLIMA — ${config.botName}*`,
    '',
    `📍 *Lugar*: ${place || city}`,
    `🌡️ *Temperatura*: ${current.temp_C} °C (sensación ${current.FeelsLikeC} °C)`,
    `☁️ *Estado*: ${current.lang_es?.[0]?.value || current.weatherDesc?.[0]?.value || '-'}`,
    `💧 *Humedad*: ${current.humidity}%`,
    `💨 *Viento*: ${current.windspeedKmph} km/h`,
    `👁️ *Visibilidad*: ${current.visibility} km`
  ].join('\n')
}

// Respaldo gratuito sin clave: Open-Meteo (geocodificación + pronóstico actual).
const openMeteo = async (city) => {
  const geo = await getJson(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=es&format=json`,
    { timeout: 15000 }
  )
  const place = geo?.results?.[0]
  if (!place) return null
  const data = await getJson(
    'https://api.open-meteo.com/v1/forecast' +
      `?latitude=${place.latitude}&longitude=${place.longitude}` +
      '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto',
    { timeout: 15000 }
  )
  const current = data?.current
  if (!current) return null
  const name = [place.name, place.admin1, place.country].filter(Boolean).join(', ')
  const temp = Math.round(current.temperature_2m)
  const feels = Math.round(current.apparent_temperature)
  const wind = Math.round(current.wind_speed_10m)
  return [
    `🌤️ *CLIMA — ${config.botName}*`,
    '',
    `📍 *Lugar*: ${name}`,
    `🌡️ *Temperatura*: ${temp} °C (sensación ${feels} °C)`,
    `☁️ *Estado*: ${WEATHER_CODES[current.weather_code] || 'Desconocido'}`,
    `💧 *Humedad*: ${Math.round(current.relative_humidity_2m)}%`,
    `💨 *Viento*: ${wind} km/h`
  ].join('\n')
}

export default {
  name: 'clima',
  alias: ['weather', 'tiempo'],
  category: 'herramientas',
  desc: 'Muestra el clima actual de una ciudad',
  usage: 'clima <ciudad>',
  cooldown: 8,
  async run(m, { text }) {
    if (!text) return m.reply('🌤️ Escribe la ciudad.\nEjemplo: *#clima San Salvador*')

    let report = null
    try {
      report = await wttrIn(text)
    } catch {
      report = null
    }
    if (!report) {
      try {
        report = await openMeteo(text)
      } catch {
        report = null
      }
    }
    if (!report) return m.reply('🔎 No encontré esa ciudad o el servicio de clima no respondió. Intenta de nuevo.')

    return m.reply(report)
  }
}
