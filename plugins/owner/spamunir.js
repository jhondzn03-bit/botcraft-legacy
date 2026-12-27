import {
  authorizeAllNow,
  autoJoinMenu,
  autoJoinWordAdd,
  autoJoinWordRemove,
  joinCommunitySpamGroups,
  leaveScrimGroups,
  setAutoJoin,
  spamBotRun
} from '../../lib/spam.js'

const splitWords = (input = '') =>
  String(input)
    .split(/[\s,;]+/)
    .map((word) => word.trim().toLowerCase())
    .filter(Boolean)

export default {
  name: 'spamgpunir',
  alias: ['spamunirgp', 'spamunirgrupos', 'spamgpspamunir', 'spamautounir', 'spamunirauto', 'autounirspam', 'spamgp'],
  category: 'owner',
  desc: 'Une el bot a todos los grupos spam/vv2/vs de los enlaces que lleguen, y los autoriza',
  usage: 'spamunirgp on|off|autorizar|agregar <palabra>|quitar <palabra1,palabra2>',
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
        return m.reply('🟢 *Auto-unir activado*.\n\nCuando llegue un mensaje con enlaces de grupos spam/vv2/vs, el bot se une a TODOS y los autoriza. Descarta RECLU, Comunidad, SCRIMS, STORE, VENTAS y PRUEBAS.')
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
        const words = splitWords(word)
        if (!words.length) return m.reply('⚠️ Uso: `.spamunirgp agregar <palabra>`')
        const added = []
        const rejected = []
        for (const item of words) {
          if (autoJoinWordAdd(item)) added.push(item)
          else rejected.push(item)
        }
        const lines = []
        if (added.length) lines.push(`✅ Palabras agregadas: *${added.join(', ')}*`)
        if (rejected.length) {
          lines.push(`❌ No se pudo agregar: *${rejected.join(', ')}* (RECLU, Comunidad y SCRIMS no se aceptan).`)
        }
        lines.push('', autoJoinMenu())
        return m.reply(lines.join('\n'))
      }
      if (['quitar', 'remove', 'del', 'borrar'].includes(action)) {
        const words = splitWords(word)
        if (!words.length) {
          return m.reply(
            [
              '⚠️ Indica la palabra o palabras a quitar.',
              '',
              '▸ `.spamunirgp quitar scrim,scrims comu`',
              '▸ `.spamunirgp quitar scrim`',
              '',
              autoJoinMenu()
            ].join('\n')
          )
        }
        const removed = []
        const missing = []
        for (const item of words) {
          if (autoJoinWordRemove(item)) removed.push(item)
          else missing.push(item)
        }
        const lines = []
        if (removed.length) lines.push(`✅ Palabras quitadas: *${removed.join(', ')}*`)
        if (missing.length) lines.push(`⚠️ No estaban en la lista: *${missing.join(', ')}*`)
        lines.push('', autoJoinMenu())
        return m.reply(lines.join('\n'))
      }
      if (['comunidad', 'comunidades', 'comunidad-scan', 'escanear'].includes(action)) {
        const result = await joinCommunitySpamGroups(conn, { force: true })
        if (!result.communities) {
          return m.reply('⚠️ No hay comunidades donde esté el bot, o el auto-unir está apagado.')
        }
        return m.reply(
          [
            '╭········「 🌐 COMUNIDADES 」········',
            `┃ Comunidades revisadas: *${result.communities}*`,
            `┃ Grupos spam unidos: *${result.joined}*`,
            `┃ Con solicitud pendiente: *${result.pending}*`,
            '╰········⬣',
            '',
            'Solo entra a grupos spam/vv2/vs. Nunca a "Comunidad ..." ni RECLU.'
          ].join('\n')
        )
      }
      if (['scrims', 'scrim', 'salirscrims', 'salir-scrims'].includes(action)) {
        const result = await leaveScrimGroups(conn, { force: true })
        if (!conn?.__subbot) {
          return m.reply('⚠️ Esto solo aplica a subbots. El bot principal no sale de grupos por su cuenta.')
        }
        if (!result.left) return m.reply('✅ El subbot no está en ningún grupo que diga SCRIMS.')
        return m.reply(
          `✅ Subbot salió de *${result.left}* grupo(s) SCRIMS:\n\n${result.groups.map((name) => `▸ ${name}`).join('\n')}`
        )
      }
      if (['palabras', 'lista', 'words'].includes(action)) {
        return m.reply(autoJoinMenu())
      }
      return m.reply(
        [
          '⚠️ Subcomando desconocido.',
          '',
          '▸ `.spamunirgp` — ver estado',
          '▸ `.spamunirgp on` · `.spamunirgp off`',
          '▸ `.spamunirgp autorizar` — autoriza todos los grupos',
          '▸ `.spamunirgp comunidad` — une los grupos spam de tus comunidades',
          '▸ `.spamunirgp scrims` — saca al subbot de los grupos SCRIMS',
          '▸ `.spamunirgp agregar <palabra>`',
          '▸ `.spamunirgp quitar <palabra1,palabra2>`'
        ].join('\n')
      )
    })
  }
}
