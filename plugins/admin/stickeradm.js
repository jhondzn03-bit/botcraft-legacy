import config from '../../config.js'
import { sendButtons } from '../../lib/buttons.js'
import {
  actionStatus,
  getActionSticker,
  removeActionSticker,
  removeAllActionStickers,
  STICKER_ACTIONS
} from '../../lib/group-stickers.js'

const EMOJI = { abrir: '🔓', cerrar: '🔒', kick: '🚫' }
const LABEL = { abrir: 'abrir', cerrar: 'cerrar', kick: 'kick' }

const statusText = (chat) => {
  const status = actionStatus(chat)
  return STICKER_ACTIONS.map(
    (action) => `${EMOJI[action]} ${LABEL[action]}: ${status[action] ? '✅ configurado' : '❌ sin configurar'}`
  ).join('\n')
}

const help = (p, chat) =>
  [
    '╭───STICKERS DE ADMIN꒰🪄꒱───╮',
    '│ Atajos con stickers (normales,',
    '│ animados o con audio 🔊)',
    '│ Solo para admins · cada grupo',
    '│ tiene los suyos',
    '╰────────────────────╯',
    '',
    '╭───CONFIGURAR꒰🪄꒱───╮',
    '│ Responde a un sticker con:',
    `│꒰🔓꒱${p}abrir  → abre el grupo`,
    `│꒰🔒꒱${p}cerrar  → cierra el grupo`,
    `│꒰🚫꒱${p}s kick  → expulsa a quien`,
    '│      le respondas con el sticker',
    '╰────────────────────╯',
    '',
    '╭───ESTADO EN ESTE GRUPO꒰📋꒱───╮',
    ...statusText(chat).split('\n').map((line) => `│꒰📋꒱${line}`),
    '╰────────────────────╯',
    '',
    '╭───VER꒰👀꒱───╮',
    `│꒰🪄꒱${p}revelar abrir`,
    `│꒰🪄꒱${p}revelar cerrar`,
    `│꒰🪄꒱${p}revelar kick`,
    '╰────────────────────╯',
    '',
    '╭───QUITAR꒰🗑️꒱───╮',
    `│꒰🗑️꒱${p}quitarabrir`,
    `│꒰🗑️꒱${p}quitarcerrar`,
    `│꒰🗑️꒱${p}quitarkick`,
    `│꒰🗑️꒱${p}quitartodo`,
    '╰────────────────────╯',
    '',
    '> Para expulsar: manda el sticker de kick respondiendo al mensaje de la persona.'
  ].join('\n')

export const stickerHelp = help

export default {
  name: 'revelar',
  alias: ['quitarabrir', 'quitarcerrar', 'quitarkick', 'quitartodo'],
  category: 'admin',
  desc: 'Ver o quitar los stickers de administración (abrir, cerrar, kick) de este grupo',
  usage: 'revelar <abrir|cerrar|kick> | quitarabrir | quitarcerrar | quitarkick | quitartodo',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, { command, args, prefix, conn, chat }) {
    const p = prefix || config.prefix[0] || '.'
    if (!chat) return m.reply(config.messages.onlyGroup)

    const sendHelp = async () => {
      const text = help(p, chat)
      if (!conn) return m.reply(text)
      return sendButtons(conn, m.chat, {
        text,
        buttons: STICKER_ACTIONS.map((action) => ({
          text: `${EMOJI[action]} Ver sticker de ${action}`,
          id: `revelar ${action}`
        })),
        quoted: m.raw
      })
    }

    if (command === 'quitartodo') {
      await removeAllActionStickers(chat)
      return m.reply('🗑️ Todos los stickers de administración fueron quitados en este grupo.')
    }

    if (command.startsWith('quitar')) {
      const action = command.replace('quitar', '')
      if (!STICKER_ACTIONS.includes(action)) return sendHelp()
      const existed = Boolean(chat.stickers?.[action])
      await removeActionSticker(chat, action)
      return m.reply(
        existed
          ? `🗑️ Sticker quitado: *${action}*.\nYa no hará nada al mandarlo en este grupo.`
          : `ℹ️ No había sticker configurado para *${action}*.`
      )
    }

    if (command === 'revelar') {
      const action = String(args?.[0] || '').toLowerCase()
      if (!STICKER_ACTIONS.includes(action)) {
        return sendHelp()
      }
      const sticker = await getActionSticker(chat, action)
      if (!sticker) return m.reply(`❌ No hay sticker guardado para *${action}* en este grupo.`)
      await conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
      return m.reply(
        `👀 Sticker de *${action}*.\nMándalo${action === 'kick' ? ' respondiendo al mensaje de la persona' : ''} para que el bot actúe.`
      )
    }

    return sendHelp()
  }
}
