import config from '../../config.js'
import { getImageSource } from './hd.js'

const PROVIDERS = [
  { url: 'https://bgninja.com/api/remove', field: 'file' },
  { url: 'https://api.nobg.akshit.io/api/v1/remove-background', field: 'image' }
]

const removeBackground = async (buffer) => {
  let lastError = 'Sin respuesta de la API.'
  for (const provider of PROVIDERS) {
    try {
      const form = new FormData()
      form.append(provider.field, new Blob([buffer], { type: 'image/png' }), 'imagen.png')
      const response = await fetch(provider.url, {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(60000),
        headers: { 'user-agent': 'Mozilla/5.0' }
      })
      const type = String(response.headers.get('content-type') || '')
      if (!response.ok || !type.startsWith('image/')) {
        let detail = ''
        try {
          const body = await response.json()
          detail = body?.error || body?.message || ''
        } catch {
          /* sin detalle */
        }
        lastError = `HTTP ${response.status}${detail ? `: ${String(detail).slice(0, 80)}` : ''}`
        continue
      }
      const output = Buffer.from(await response.arrayBuffer())
      if (output.length > 500) return output
      lastError = 'La API devolvió una imagen vacía.'
    } catch (error) {
      lastError = error?.message || String(error)
    }
  }
  throw new Error(`No pude quitar el fondo (${lastError}). Intenta de nuevo en unos segundos.`)
}

export default {
  name: 'removebg',
  alias: ['sinfondo', 'nofondo', 'quitarfondo'],
  category: 'herramientas',
  desc: 'Quita el fondo de una imagen y devuelve un PNG transparente',
  usage: 'removebg (responde a una imagen o pasa un enlace)',
  cooldown: 15,
  async run(m, { text, conn }) {
    const buffer = await getImageSource(m, text)
    if (!buffer) {
      return m.reply(
        [
          `🪄 *${config.botName}* — Quitar fondo`,
          '',
          'Responde a una *imagen* con *#removebg* o envía un enlace.',
          'Devuelve un PNG con el fondo transparente.',
          '',
          '▸ *#removebg* → sin fondo',
          '▸ *#sinfondo* → alias'
        ].join('\n')
      )
    }

    await m.reply(config.messages.wait)
    const result = await removeBackground(buffer)

    await conn.sendMessage(
      m.chat,
      {
        image: result,
        mimetype: 'image/png',
        caption: `🪄 *Fondo eliminado* · ${config.botName}`
      },
      { quoted: m.raw }
    )
  }
}
