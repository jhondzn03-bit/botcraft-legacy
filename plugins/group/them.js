import config from '../../config.js'
import { getBuffer } from '../../lib/functions.js'
import {
  COLOR_PRESETS,
  THEME_PRESETS,
  applyGroupTheme
} from '../../lib/group-theme.js'
import { getImageSource } from '../herramientas/hd.js'

const SCHEMES = Object.keys(THEME_PRESETS)
const BASIC_COLORS = ['pink', 'red', 'emerald', 'royal-blue', 'tyrian-purple', 'black', 'white', 'yellow', 'orange', 'cyan']

const helpText = () =>
  [
    `🎨 *${config.botName} — TEMAS DE GRUPO*`,
    '',
    '• *.them pink* — color de fondo',
    '• *.them #ff69b4* — color hex',
    '• *.them preset pink* — esquema oficial',
    '• *.them bubble royal-blue* — color de burbujas',
    '• *.them pink bubble royal-blue* — combinado',
    '• *.them reset* — restablecer',
    '• Responde a una imagen con *.them* — fondo personalizado',
    '• *.them https://...* — fondo desde URL',
    '• *.them list* — ver colores y esquemas',
    '',
    `Esquemas: ${SCHEMES.join(', ')}`
  ].join('\n')

const listText = () =>
  [
    `🎨 *${config.botName} — TEMAS DE GRUPO*`,
    '',
    `*Esquemas oficiales:*`,
    SCHEMES.map((name) => `▸ ${name}`).join('\n'),
    '',
    `*Colores:*`,
    BASIC_COLORS.map((name) => `▸ ${name} (#${COLOR_PRESETS[name].hex})`).join('\n'),
    '',
    '_También acepta cualquier color hex, por ejemplo #ff69b4._',
    '_Ejemplos: .them pink · .them preset pink · .them bubble royal-blue_'
  ].join('\n')

export default {
  name: 'them',
  alias: ['grouptheme', 'temagp', 'temagrupo'],
  category: 'group',
  desc: 'Cambia el tema del grupo (fondo y color de burbujas)',
  usage: 'them pink · them preset pink · them bubble royal-blue · them reset · them list',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 6,
  async run(m, { args, text, conn }) {
    const tokens = (args || []).map((item) => String(item).toLowerCase()).filter(Boolean)
    const first = tokens[0] || ''

    if (first === 'list' || first === 'lista') return m.reply(listText())
    if (!tokens.length && !m.quoted?.isMedia && !m.isMedia) return m.reply(helpText())

    const runTheme = async (options) => {
      await m.reply(config.messages.wait)
      const result = await applyGroupTheme(conn, m.chat, options)
      return m.reply(`✅ ${result.description}.\n\n— ${config.botName}`)
    }

    try {
      if (first === 'reset' || first === 'restablecer') {
        return await runTheme({ type: 'reset' })
      }

      if (first === 'preset' || first === 'esquema') {
        const name = tokens[1]
        if (!name || !THEME_PRESETS[name]) {
          return m.reply(`❌ Esquema inválido.\nUsa: ${SCHEMES.join(', ')}`)
        }
        return await runTheme({ type: 'preset', color: name })
      }

      if (first === 'bubble' || first === 'burbuja') {
        const name = tokens[1]
        if (!name) return m.reply('❌ Indica el color de burbujas. Ejemplo: *.them bubble royal-blue*')
        return await runTheme({ type: 'bubble', bubble: name })
      }

      if (tokens.includes('bubble') || tokens.includes('burbuja')) {
        const color = tokens[0]
        const bubbleIndex = tokens.findIndex((item) => item === 'bubble' || item === 'burbuja')
        const bubble = tokens[bubbleIndex + 1]
        if (!color || !bubble) {
          return m.reply('❌ Formato: *.them pink bubble royal-blue*')
        }
        return await runTheme({ type: 'color', color, bubble })
      }

      const isUrl = /^https?:\/\//i.test(first)
      if (isUrl || !tokens.length) {
        const buffer = await getImageSource(m, isUrl ? first : '').catch(() => null)
        if (!buffer) {
          return m.reply(`❌ No encontré la imagen.\nResponde a una imagen con *.them* o envía *.them https://...*`)
        }
        // Si además pidieron burbujas, se aplican junto al fondo.
        const bubble = tokens.find((item) => item === 'bubble') ? tokens[tokens.indexOf('bubble') + 1] : undefined
        return await runTheme({ type: 'image', image: buffer, bubble })
      }

      if (!/^[#]?[0-9a-z-]+$/i.test(first)) {
        return m.reply(helpText())
      }
      return await runTheme({ type: 'color', color: first })
    } catch (error) {
      return m.reply(`❌ No pude cambiar el tema: ${error.message}`)
    }
  }
}
