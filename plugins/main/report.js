import config from '../../config.js'

export default {
  name: 'report',
  alias: ['reporte', 'reportar', 'sugerencia'],
  category: 'main',
  desc: 'Envía un reporte o sugerencia al propietario del bot',
  usage: 'report <texto>',
  cooldown: 60,
  async run(m, { conn, text }) {
    if (!text) return m.reply(`✏️ Escribe el reporte.\n\nEjemplo: *#report el comando sticker falla con videos*`)
    const owner = String(config.owners[0]?.number || '').replace(/\D/g, '')
    if (!owner) return m.reply('⚠️ El propietario no está configurado.')

    const message = [
      `📮 *NUEVO REPORTE — ${config.botName}*`,
      '',
      `👤 De: ${m.pushName || 'Usuario'} (+${m.senderNumber})`,
      `💬 Chat: ${m.isGroup ? 'Grupo' : 'Privado'} (${m.chat})`,
      '',
      `📝 Mensaje:`,
      text
    ].join('\n')

    await conn.sendMessage(`${owner}@s.whatsapp.net`, { text: message })
    await m.reply(`✅ Reporte enviado al propietario de *${config.botName}*. ¡Gracias por ayudar!`)
  }
}
