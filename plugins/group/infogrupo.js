import config from '../../config.js'

export default {
  name: 'infogrupo',
  alias: ['groupinfo', 'datosgrupo', 'infogp'],
  category: 'group',
  desc: 'Muestra la información del grupo: nombre, dueño, miembros y administradores',
  usage: 'infogrupo',
  group: true,
  cooldown: 4,
  async run(m, { metadata, conn }) {
    if (!metadata) return m.reply('⚠️ No pude leer la información del grupo.')
    const participants = metadata.participants || []
    const admins = participants.filter((p) => p.admin === 'admin' || p.admin === 'superadmin')
    const owner = participants.find((p) => p.admin === 'superadmin')
    const created = metadata.creation
      ? new Date(Number(metadata.creation) * 1000).toLocaleDateString('es-ES')
      : 'Desconocida'

    return conn.sendMessage(
      m.chat,
      {
        text: [
          `╭─ ୨୧ 𝐈𝐧𝐟𝐨 𝐝𝐞𝐥 𝐠𝐫𝐮𝐩𝐨 ‹𝟹  ─ ─ ╮`,
          `│˚.🏷️ Nombre: *${metadata.subject || 'Sin nombre'}*`,
          `│˚.🆔 ID: ${m.chat}`,
          `│˚.👥 Miembros: *${participants.length}*`,
          `│˚.🛡️ Admins: *${admins.length}*`,
          `│˚.👑 Dueño: *${owner ? `+${String(owner.phoneNumber || owner.id).split('@')[0]}` : 'Desconocido'}*`,
          `│˚.📅 Creado: ${created}`,
          `│˚.📝 Descripción: ${metadata.desc || 'Sin descripción'}`,
          '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯',
          '',
          `— ${config.botName}`
        ].join('\n')
      },
      { quoted: m.raw }
    )
  }
}
