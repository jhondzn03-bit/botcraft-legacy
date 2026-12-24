import config from '../../config.js'
import activity from '../../lib/activity.js'
import {
  answerQuestion,
  clearAllHistory,
  cooldownLeft,
  forget,
  iaStatus,
  isIaOn,
  markAnswered,
  setIa
} from '../../lib/ia.js'

const HELP = (prefix) =>
  [
    '🧠 *CUERVO GÉMINIS IA · tutor de Cuervo Géminis*',
    '',
    'Actívalo y luego escribe tu duda normal. El bot te responde con las clases.',
    '',
    '*Comandos:*',
    `• ${prefix}botcraftia on — activar en este chat`,
    `• ${prefix}botcraftia off — desactivar`,
    `• ${prefix}botcraftia estado — ver si está activo`,
    `• ${prefix}botcraftia reset — borrar la memoria de la charla`,
    `• ${prefix}botcraftia <pregunta> — preguntar ahora mismo`,
    '',
    '*Ejemplo:*',
    '> tengo un problema con esto',
    '> error: Cannot find module \'baileys\'',
    '',
    `_Modo actual: ${iaStatus().mode} · ${iaStatus().model}_`
  ].join('\n')

const ON_TEXT = [
  '🟢 *CUERVO GÉMINIS IA activada en este chat.*',
  '',
      'Escribe tu duda directamente. Por ejemplo:',
    '• "me sale error al instalar baileys"',
    '• "no me conecta el bot en Termux"',
    '• "cómo hago un comando nuevo"',
    '',
    'También puedes mandar una *captura* del error y la analizo.',
  '',
  '_Responde solo mientras esté activa. Apágala con #botcraftia off._'
].join('\n')

const OFF_TEXT = '🔴 *CUERVO GÉMINIS IA desactivada.* El chat vuelve a la normalidad. Puedes prenderla otra vez con *#botcraftia on*.'

export default {
  name: 'botcraftia',
  alias: ['ia', 'tutor', 'botia'],
  category: 'main',
  desc: 'Tutor con IA: responde dudas de las clases dentro del chat',
  usage: 'botcraftia on|off|estado|reset [pregunta]',
  cooldown: 3,
  async run(m, { args, text, isOwner, isAdmin, prefix, conn }) {
    const option = String(args[0] || '').toLowerCase()
    const question = args.slice(1).join(' ').trim()

    if (m.isGroup && !isOwner && !isAdmin) {
      return m.reply('🚫 Solo un *administrador* del grupo o el dueño puede cambiar el tutor de IA.')
    }

    if (!option || ['ayuda', 'help'].includes(option)) return m.reply(HELP(prefix))

    if (['on', 'activar', 'encender', '1'].includes(option)) {
      setIa(m, true)
      if (!question) return m.reply(ON_TEXT)
    }

    if (['off', 'desactivar', 'apagar', '0'].includes(option)) {
      setIa(m, false)
      forget(m.chat)
      return m.reply(OFF_TEXT)
    }

    if (['reset', 'limpiar', 'borrar'].includes(option)) {
      forget(m.chat)
      return m.reply('♊ Memoria de la charla borrada. El tutor sigue activo.')
    }

    if (['estado', 'status', 'info'].includes(option)) {
      const status = iaStatus()
      return m.reply(
        [
          '🧠 *Estado de CUERVO GÉMINIS IA*',
          '',
          `· Chat: *${isIaOn(m) ? 'activo' : 'apagado'}*`,
          `· Motor: *${status.mode}*`,
          `· Modelo: ${status.model}`,
          status.baseUrl ? `· Servidor: ${status.baseUrl}` : '· Sin llave: responde con el curso',
          `· Imágenes: ${status.vision ? `sí (${status.vision})` : 'no (falta AI_VISION_API_KEY)'}`,
          '',
          `_Actívalo con ${prefix}botcraftia on_`
        ].join('\n')
      )
    }

    if (['global', 'todos'].includes(option) && isOwner) {
      if (question === 'off') {
        clearAllHistory()
        return m.reply('♊ Memoria de todos los chats borrada.')
      }
      return m.reply(`🧠 Chats con memoria activa: *${iaStatus().chats}*`)
    }

    // Sin subcomando reconocido: se toma todo como pregunta.
    const doubt = [option, ...args.slice(1)].join(' ').trim() || text
    if (!doubt) return m.reply(HELP(prefix))

    const wait = cooldownLeft(m.chat)
    if (wait) return m.reply(`⏳ Espera *${wait}s* antes de otra pregunta.`)

    await conn.sendPresenceUpdate('composing', m.chat).catch(() => {})
    const answer = await answerQuestion({ chat: m.chat, question: doubt, jid: m.sender })
    markAnswered(m.chat)

    if (answer.note) await m.reply(`⚠️ ${answer.note}`).catch(() => {})
    for (const part of answer.parts) {
      await m.reply(part)
    }

    activity.record('ia', {
      chat: m.chat,
      isGroup: Boolean(m.isGroup),
      sender: m.senderNumber,
      source: answer.source,
      chars: answer.parts.join('').length
    })
  }
}
