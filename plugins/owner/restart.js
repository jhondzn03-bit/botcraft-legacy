import config from '../../config.js'

export default {
  name: 'restart',
  alias: ['reiniciar'],
  category: 'owner',
  desc: 'Reinicia el proceso del bot (requiere que el hosting lo reinicie)',
  usage: 'restart',
  owner: true,
  cooldown: 5,
  async run(m, { db }) {
    await m.reply(
      `♻️ Para reiniciar *${config.botName}* usa el botón *Restart* del panel.\n\n` +
        'No cierro el proceso desde aquí: en Pelican/Lunafy el servidor quedaría offline y no vuelve solo.'
    )
    await db.flush()
  }
}
