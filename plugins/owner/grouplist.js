import config from '../../config.js'

export default {
  name: 'grouplist',
  alias: ['listgrupos', 'gruposbot', 'listagrupos'],
  category: 'owner',
  desc: 'Lista los grupos donde está el bot',
  usage: 'grouplist',
  owner: true,
  cooldown: 5,
  async run(m, { conn }) {
    await m.reply(config.messages.wait)
    const groups = await conn.groupFetchAllParticipating().catch(() => ({}))
    const list = Object.values(groups || {})
    if (!list.length) return m.reply('⚠️ El bot no está en ningún grupo.')
    const lines = list
      .slice(0, 80)
      .map(
        (group, index) =>
          `${index + 1}. *${group.subject || 'Grupo'}*\n   ${group.id} · ${group.participants?.length || 0} miembros`
      )
    return m.reply(
      [
        `👥 *Grupos del bot (${list.length})* · ${config.botName}`,
        '',
        ...lines,
        ...(list.length > 80 ? ['', `_... y ${list.length - 80} más._`] : [])
      ].join('\n')
    )
  }
}
