import config from '../../config.js'

export default {
  name: 'grouptime',
  alias: ['tiempogrupo', 'groupcreation'],
  category: 'group',
  desc: 'Muestra la fecha de creación del grupo',
  usage: 'grouptime',
  group: true,
  cooldown: 4,
  async run(m, { metadata }) {
    if (!metadata) return m.reply('⚠️ No pude leer los datos del grupo.')
    const created = metadata.creation ? new Date(metadata.creation * 1000) : null
    const lines = [
      `📅 *${config.botName}*`,
      '',
      `🏷️ Grupo: *${metadata.subject || 'Sin nombre'}*`,
      `👥 Miembros: *${metadata.participants?.length || 0}*`,
      created ? `🕐 Creado: *${created.toLocaleString('es-ES')}*` : '🕐 Fecha de creación no disponible'
    ]
    return m.reply(lines.join('\n'))
  }
}
