import {
  authorizeAllNow,
  autoJoinMenu,
  autoJoinWordAdd,
  autoJoinWordRemove,
  setAutoJoin,
  spamBotRun
} from '../../lib/spam.js'

export default {
  name: 'spamgpunir',
  alias: ['spamgpspamunir', 'spamautounir', 'spamunirauto', 'autounirspam', 'spamgp'],
  category: 'owner',
  desc: 'Une el bot solo a grupos spam/vv2/vs/reclu que aparezcan en enlaces, y los autoriza',
  usage: 'spamgpunir on|off|autorizar|agregar <palabra>|quitar <palabra>',
  owner: true,
  cooldown: 2,
  async run(m, { args, conn }) {
    const action = String(args[0] || '').toLowerCase()
    const word = args.slice(1).join(' ').trim()

    return spamBotRun(conn, async () => {
      if (!action || ['estado', 'status', 'menu', 'ver'].includes(action)) {
        return m.reply(autoJoinMenu())
      }
      if (['on', 'activar', 'encender', 'si', 'sí'].includes(action)) {
        setAutoJoin(true)
        return m.reply('🟢 *Auto-unir activado*.\n\nCuando llegue un enlace de grupo spam/vv2/vs/reclu, el bot se une solo y lo autoriza.')
      }
      if (['off', 'apagar', 'desactivar', 'no'].includes(action)) {
        setAutoJoin(false)
        return m.reply('🔴 *Auto-unir apagado*.\n\nEl bot ya no se unirá solo a grupos por enlaces.')
      }
      if (['autorizar', 'autorizartodos', 'authall', 'autorizar-todos'].includes(action)) {
        const count = authorizeAllNow()
        return m.reply(`✅ *${count} grupos autorizados*.\n\nYa pueden recibir campañas con \`.spam enviar todos\`.`)
      }
      if (['agregar', 'add', 'palabra'].includes(action)) {
        if (!word) return m.reply('⚠️ Uso: `.spamgpunir agregar <palabra>`')
        const added = autoJoinWordAdd(word)
        if (!added) return m.reply(`❌ No se puede agregar *${word}*.\n\nLos grupos RECLU y RECLUTAMIENTO son de teams y no se aceptan.`)
        return m.reply(`✅ Palabra agregada: *${word}*\n\n${autoJoinMenu()}`)
      }
      if (['quitar', 'remove', 'del', 'borrar'].includes(action)) {
        if (!word) return m.reply('⚠️ Uso: `.spamgpunir quitar <palabra>`')
        const removed = autoJoinWordRemove(word)
        return m.reply(
          removed
            ? `✅ Palabra quitada: *${word}*`
            : `❌ No encontré la palabra \`${word}\` en la lista.`
        )
      }
      if (['palabras', 'lista', 'words'].includes(action)) {
        return m.reply(autoJoinMenu())
      }
      return m.reply(
        [
          '⚠️ Subcomando desconocido.',
          '',
          '▸ `.spamgpunir` — ver estado',
          '▸ `.spamgpunir on` · `.spamgpunir off`',
          '▸ `.spamgpunir autorizar` — autoriza todos los grupos',
          '▸ `.spamgpunir agregar <palabra>`',
          '▸ `.spamgpunir quitar <palabra>`'
        ].join('\n')
      )
    })
  }
}
