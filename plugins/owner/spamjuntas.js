import { sendAllCampaigns, stopAllCampaigns } from '../../lib/spam.js'

const parseEvery = (input = '') => {
  const text = String(input || '')
    .trim()
    .toLowerCase()
    .replace(/^cada\s+/, '')
    .replace(/^\+/, '')
  if (!text) return 0
  const match = text.match(/^(\d+)\s*(?:m|min|minutos?)?$/)
  if (!match) return null
  const minutes = Number(match[1])
  return minutes > 0 ? minutes : null
}

export default {
  name: 'spamjuntas',
  alias: ['spamtodas', 'spamcampanas', 'spammandartodas', 'spamall'],
  category: 'owner',
  desc: 'Envía todas las campañas juntas, sin esperar el enfriamiento, y repite cada cierto tiempo',
  usage: 'spamjuntas [15m] | parar',
  owner: true,
  cooldown: 3,
  async run(m, { args, conn }) {
    const first = String(args[0] || '').toLowerCase()

    if (['parar', 'stop', 'off', 'cancelar'].includes(first)) {
      const removed = await stopAllCampaigns(conn)
      return m.reply(
        removed
          ? `🛑 Envío de todas las campañas detenido.\n\n▸ Programaciones quitadas: *${removed}*`
          : 'ℹ️ No hay envío de todas las campañas activo.'
      )
    }

    const raw = args.join(' ').trim()
    const once = ['ya', 'ahora', 'una', 'vez', 'una-vez'].includes(first)
    const minutes = raw && !once ? parseEvery(raw) : 0
    if (minutes === null) {
      return m.reply(
        [
          '⚠️ Tiempo inválido.',
          '',
          '▸ `.spamjuntas` — envía todas una vez ahora',
          '▸ `.spamjuntas 15m` — envía todas y repite cada 15 minutos',
          '▸ `.spamjuntas parar` — detiene la repetición'
        ].join('\n')
      )
    }

    const result = await sendAllCampaigns(conn, minutes)
    if (!result.ok) {
      if (result.reason === 'pausado') {
        return m.reply('🛑 Los envíos están detenidos. Usa `.spam reanudar` primero.')
      }
      if (result.reason === 'sin-campanas') return m.reply('⚠️ No hay campañas guardadas todavía.')
      if (result.reason === 'sin-grupos') return m.reply('⚠️ No hay grupos autorizados.')
      return m.reply('⚠️ No hay conexión con WhatsApp.')
    }
    return m.reply(
      [
        '✅ Todas las campañas se envían juntas.',
        '',
        `📨 Campañas: *${result.campaigns}*`,
        `👥 Grupos: *${result.groups}*`,
        ...(result.minutes ? [`🔁 Repetición: cada *${result.minutes}* min`] : []),
        '⚡ Sin esperar el enfriamiento.',
        '',
        result.minutes
          ? 'Primer envío: ya mismo.\n▸ `.spamjuntas parar` para detenerlo.'
          : '▸ `.spamjuntas 15m` para repetirlo.'
      ].join('\n')
    )
  }
}
