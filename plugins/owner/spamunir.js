import {
  authorizeAllNow,
  autoJoinMenu,
  autoJoinWordAdd,
  autoJoinWordRemove,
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
  desc: 'Une el bot solo a grupos spam/vv2/vs que aparezcan en enlaces, y los autoriza',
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
        return m.reply('🟢 *Auto-unir activado*.\n\nCuando llegue un enlace de grupo spam/vv2/vs, el bot se une solo y lo autoriza.')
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
          lines.push(`❌ No se pudo agregar: *${rejected.join(', ')}* (RECLU y RECLUTAMIENTO no se aceptan).`)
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
          '▸ `.spamunirgp agregar <palabra>`',
          '▸ `.spamunirgp quitar <palabra1,palabra2>`'
        ].join('\n')
      )
    })
  }
}
