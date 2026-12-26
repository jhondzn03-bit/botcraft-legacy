import {
  createSpamGroupNow,
  fillSpamGroupsNow,
  setSpamFactory,
  spamBotRun,
  spamFactoryMenu
} from '../../lib/spam.js'

const positiveInt = (value) => {
  const number = Number(String(value || '').replace(/\D/g, ''))
  return Number.isFinite(number) && number > 0 ? number : null
}

export default {
  name: 'spamgrupos',
  alias: ['spamgpauto', 'spamcreargp', 'spamfabricargp', 'spamllenargp', 'spamllena'],
  category: 'owner',
  desc: 'El bot crea grupos de spam y trata de llenarlos con miembros de sus grupos',
  usage: 'spamgrupos on|off|crear [nombre]|llenar [jid|todos]|objetivo <n>|max <n>|nombre <texto>',
  owner: true,
  cooldown: 3,
  async run(m, { args, conn }) {
    const action = String(args[0] || '').toLowerCase()
    const rest = args.slice(1).join(' ').trim()

    return spamBotRun(conn, async () => {
      if (!action || ['estado', 'status', 'menu', 'ver', 'lista'].includes(action)) {
        return m.reply(spamFactoryMenu())
      }
      if (['on', 'activar', 'encender', 'si', 'sí'].includes(action)) {
        setSpamFactory({ enabled: true })
        return m.reply(
          '🏭 *Fábrica de grupos spam activada*.\n\n⚠️ Crear grupos y agregar gente seguido hace que WhatsApp suspenda el número. El bot irá despacio: máximo 1 grupo nuevo cada 30 min y pocos agregados por vuelta.'
        )
      }
      if (['off', 'apagar', 'desactivar', 'no'].includes(action)) {
        setSpamFactory({ enabled: false })
        return m.reply('🔴 *Fábrica de grupos spam apagada*.\n\nEl bot ya no creará ni llenará grupos por su cuenta. Así la cuenta está más segura.')
      }
      if (['crear', 'nuevo', 'create'].includes(action)) {
        await m.react('⏳').catch(() => {})
        const result = await createSpamGroupNow(conn, rest)
        if (!result.ok) {
          await m.react('❌').catch(() => {})
          return m.reply(`❌ No pude crear el grupo: ${result.message}`)
        }
        await m.react('✅').catch(() => {})
        const filled = result.filled || {}
        return m.reply(
          [
            '✅ *Grupo spam creado*',
            '',
            `🏷️ Nombre: *${result.group.name}*`,
            `🆔 ${result.group.id}`,
            `👥 Miembros: *${filled.members ?? 0}* · agregados ahora: *${filled.added ?? 0}*`,
            `🎯 Objetivo: *${result.group.targetMembers}*`,
            '',
            '▸ `.spamgrupos llenar` para intentar agregar más'
          ].join('\n')
        )
      }
      if (['llenar', 'fill', 'invitar', 'agregar'].includes(action)) {
        await m.react('⏳').catch(() => {})
        const result = await fillSpamGroupsNow(conn, rest)
        if (!result.groups.length) {
          await m.react('❌').catch(() => {})
          return m.reply('⚠️ No hay grupos creados por el bot. Créalos con `.spamgrupos crear`.')
        }
        await m.react(result.added > 0 ? '✅' : '⚠️').catch(() => {})
        return m.reply(
          [
            '👥 *Intento de llenado terminado*',
            '',
            `✅ Agregados: *${result.added}*`,
            ...result.groups.slice(0, 10).map(
              (group) =>
                `▸ ${group.name}: ${group.added} agregados · ${group.members} miembros${
                  group.full ? ' · ✅ lleno' : group.gone ? ' · ⚠️ el bot ya no está' : ''
                }`
            ),
            '',
            'Solo se agregan números de los grupos donde ya está el bot.'
          ].join('\n')
        )
      }
      if (['objetivo', 'meta', 'target'].includes(action)) {
        const value = positiveInt(rest)
        if (!value) return m.reply('⚠️ Uso: `.spamgrupos objetivo <número>` (por ejemplo 50)')
        const factory = setSpamFactory({ targetMembers: Math.min(1024, value) })
        return m.reply(`🎯 Objetivo por grupo: *${factory.targetMembers}* miembros.`)
      }
      if (['max', 'maximo', 'máximo', 'limite', 'límite'].includes(action)) {
        const value = positiveInt(rest)
        if (!value) return m.reply('⚠️ Uso: `.spamgrupos max <número>` (por ejemplo 3)')
        const factory = setSpamFactory({ maxGroups: Math.min(20, value) })
        return m.reply(`🏭 Máximo de grupos creados: *${factory.maxGroups}*.`)
      }
      if (['nombre', 'prefijo', 'prefix'].includes(action)) {
        const prefix = rest.slice(0, 60).trim()
        if (!prefix) return m.reply('⚠️ Uso: `.spamgrupos nombre <texto>` (por ejemplo: SPAM VV2)')
        const factory = setSpamFactory({ prefix })
        return m.reply(`🏷️ Nombre base de los grupos: *${factory.prefix} ⚫ N*.`)
      }
      return m.reply(
        [
          '⚠️ Subcomando desconocido.',
          '',
          '▸ `.spamgrupos` — ver estado',
          '▸ `.spamgrupos on` · `.spamgrupos off`',
          '▸ `.spamgrupos crear [nombre]`',
          '▸ `.spamgrupos llenar [jid|todos]`',
          '▸ `.spamgrupos objetivo <n>` · `.spamgrupos max <n>`',
          '▸ `.spamgrupos nombre <texto>`'
        ].join('\n')
      )
    })
  }
}
