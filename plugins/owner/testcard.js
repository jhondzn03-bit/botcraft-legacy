import config from '../../config.js'
import { sendCardButtons, statusCard } from '../../lib/buttons.js'

export default {
  name: 'testcard',
  alias: ['cardsend', 'testtarjeta', 'pruebatarjeta'],
  category: 'owner',
  owner: true,
  desc: 'Envía un mensaje de prueba con la tarjeta «WhatsApp business • Estado» y botones',
  usage: 'testcard',
  cooldown: 3,
  async run(m, { conn, prefix }) {
    const card = await statusCard()
    const thumb = card?.message?.locationMessage?.jpegThumbnail
    const text = [
      '🖤 *Prueba de tarjeta y botones* 🐦‍⬛♊',
      '',
      `Tarjeta: *WhatsApp business • Estado*`,
      `Miniatura: *${thumb ? `${Buffer.byteLength(thumb)} bytes` : 'sin miniatura (se usó el texto)'}*`,
      '',
      'Si ves esta tarjeta arriba del mensaje y los botones funcionan, la configuración está bien.'
    ].join('\n')
    const sent = await sendCardButtons(conn, m.chat, {
      text,
      footer: `${config.botName} · prueba de tarjeta`,
      buttons: [
        { text: '🖤 Menú', id: 'menu' },
        { text: '♊ Estado spam', id: 'spam estado' }
      ]
    })
    if (!sent) {
      return m.reply(
        `⚠️ No se pudo enviar con botones (${prefix}testcard). Revisa que la sesión esté conectada y que los botones estén activos en config.menu.buttons.`
      )
    }
    return sent
  }
}
