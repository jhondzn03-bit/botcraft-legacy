import config from '../../config.js'

export default {
  name: 'autoread',
  alias: ['leer', 'marcarleido'],
  category: 'owner',
  desc: 'Activa o desactiva la lectura automática de mensajes',
  usage: 'autoread on | autoread off',
  owner: true,
  cooldown: 3,
  async run(m, { args, text, prefix, db }) {
    const option = String(args[0] || text || '').trim().toLowerCase()
    const current = db.data.settings.autoread === true
    const p = prefix || config.prefix[0] || '.'

    if (!option) {
      return m.reply(
        [
          '╭········「 👁️ AUTOREAD 」········',
          `┃ Estado: ${current ? '🟢 *activado*' : '🔴 *desactivado*'}`,
          '╰········⬣',
          '',
          'Con autoread activado el bot marca los mensajes como leídos,',
          'así el número no acumula chats sin leer.',
          '',
          `▸ Activar: *${p}autoread on*`,
          `▸ Desactivar: *${p}autoread off*`
        ].join('\n')
      )
    }

    const on = ['on', 'si', 'sí', 'activar', 'enable', '1'].includes(option)
    const off = ['off', 'no', 'desactivar', 'disable', '0'].includes(option)
    if (!on && !off) {
      return m.reply(`❌ Opción inválida: *${option}*\n\nUsa: *${p}autoread on* o *${p}autoread off*`)
    }

    db.data.settings.autoread = on
    await db.write()
    return m.reply(
      on
        ? '👁️ *Autoread activado*\n\nEl bot marcará los mensajes entrantes como leídos (también en subbots).'
        : '🙈 *Autoread desactivado*\n\nLos mensajes quedarán sin leer hasta que los abras.'
    )
  }
}
