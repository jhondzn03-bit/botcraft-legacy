import config from '../../config.js'
import { DESCRIPTION_HELP, DESCRIPTION_PRESETS } from '../../lib/community.js'

export default {
  name: 'desc',
  alias: ['descripcion', 'descripción', 'setdescripciongp', 'groupdesc'],
  category: 'group',
  desc: 'Muestra o cambia la descripción del grupo, con textos de comunidad y academia',
  usage: 'desc [texto|comunidad|academia]',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 5,
  async run(m, { text, conn, metadata, prefix }) {
    if (!text) {
      return m.reply(
        [
          `📝 *Descripción del grupo*`,
          '',
          metadata?.desc || 'Sin descripción.',
          '',
          DESCRIPTION_HELP(prefix),
          '',
          `— ${config.botName}`
        ].join('\n')
      )
    }

    const preset = DESCRIPTION_PRESETS[String(text).trim().toLowerCase()]
    if (!preset && String(text).trim().toLowerCase() === 'ayuda') {
      return m.reply(DESCRIPTION_HELP(prefix))
    }

    const description = preset ? preset(prefix) : String(text).slice(0, 512)
    await conn.groupUpdateDescription(m.chat, description)
    return m.reply(
      [
        `✅ Descripción del grupo actualizada${preset ? ' con el texto de la comunidad' : ''}.`,
        '',
        description,
        '',
        `— ${config.botName}`
      ].join('\n')
    )
  }
}
