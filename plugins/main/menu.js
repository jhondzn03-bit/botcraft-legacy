import config from '../../config.js'
import { buildAllCategoryMenus, buildCategoryMenu, buildMainMenu } from '../../lib/menu.js'
import { getVisiblePlugins } from '../../lib/plugins.js'
import { bannerContext, getBannerBuffer } from '../../lib/banner.js'
import { sendButtons } from '../../lib/buttons.js'

// Envía el banner y el texto del menú en UN solo mensaje: la foto lleva el
// menú como pie de foto. Si WhatsApp rechaza un texto largo como pie de foto,
// se manda el texto con el banner pegado como vista previa (también un solo
// mensaje).
const sendBanner = async ({ m, conn }, text, mentions = []) => {
  if (!conn) return false
  const buffer = await getBannerBuffer()
  if (buffer) {
    try {
      await conn.sendMessage(
        m.chat,
        {
          image: buffer,
          mimetype: 'image/jpeg',
          caption: text,
          ...(mentions.length ? { mentions } : {})
        },
        { quoted: m.raw }
      )
      return true
    } catch {
      /* se intenta como texto con banner pegado */
    }
  }

  const contextInfo = await bannerContext()
  if (contextInfo) {
    try {
      await conn.sendMessage(
        m.chat,
        { text, contextInfo, ...(mentions.length ? { mentions } : {}) },
        { quoted: m.raw }
      )
      return true
    } catch {
      return false
    }
  }
  return false
}

const send = async ({ m, conn }, text, buttons = [], mentions = []) => {
  const sent = await sendBanner({ m, conn }, text, mentions)

  if (!sent) {
    if (conn) {
      await conn.sendMessage(
        m.chat,
        { text, ...(mentions.length ? { mentions } : {}) },
        { quoted: m.raw }
      )
    } else {
      await m.reply(text)
    }
  }

  if (buttons.length && conn) {
    await sendButtons(conn, m.chat, {
      text: '📂 *Accesos rápidos*',
      buttons,
      quoted: m.raw
    })
  }
}

const mainShortcuts = (categories = []) => {
  const visible = (categories || []).filter((category) => category?.commands?.length)
  const buttons = []
  if (visible.length) {
    buttons.push({
      text: '📂 Seleccionar categoría',
      title: 'Seleccionar categoría',
      sections: [
        {
          title: 'Categorías',
          rows: visible.map((category) => ({
            title: `${category.emoji || '📁'} ${category.name}`,
            description: `${category.commands.length} comandos`,
            id: `menu ${category.id}`
          }))
        }
      ]
    })
  }
  buttons.push({ text: '🧰 Herramientas', id: 'menu herramientas' })
  buttons.push({ text: '📥 Descargas', id: 'menu descargas' })
  buttons.push({ text: '🌸 Anime', id: 'menu anime' })
  buttons.push({ text: '🛡️ Admin', id: 'menu admin' })
  buttons.push({ text: '📚 Todas las secciones', id: 'menucat all' })
  if (config.menu.groupUrl) buttons.push({ text: '↗ Grupo oficial', url: config.menu.groupUrl })
  return buttons
}

const categoryShortcuts = () => [
  { text: '🏠 Menú principal', id: 'menu' },
  { text: '🗂️ Directorio', id: 'menucat' },
  { text: '📚 Todas las secciones', id: 'menucat all' }
]

export default {
  name: 'menu',
  alias: ['help', 'ayuda', 'comandos'],
  category: 'main',
  desc: 'Muestra el menú principal y los menús por categoría',
  usage: 'menu [categoría|all]',
  cooldown: 3,
  async run(m, { args, prefix, categories, conn }) {
    const ctx = { m, conn }
    const option = (args[0] || '').toLowerCase()
    const total = getVisiblePlugins().length
    const list = categories.filter((category) => category.commands.length)

    if (option === 'all' || option === 'todo') {
      return send(ctx, buildAllCategoryMenus({ categories: list, prefix }))
    }

    if (option) {
      const category = categories.find(
        (item) => item.id === option || item.name.toLowerCase() === option
      )
      if (!category) {
        const names = categories.map((item) => `• ${prefix}menu ${item.id}`).join('\n')
        return m.reply(`❌ No existe la categoría *${option}*.\n\n${names}`)
      }
      return send(ctx, buildCategoryMenu({ category, prefix }), categoryShortcuts())
    }

    const senderJid = String(m.sender || '').replace(/:\d+@/, '@')
    const senderNumber = senderJid.split('@')[0] || m.senderNumber || ''
    const mentionJid = senderJid.includes('@') ? senderJid : `${senderNumber}@s.whatsapp.net`
    return send(
      ctx,
      buildMainMenu({
        categories: list,
        prefix,
        userName: m.pushName || 'Usuario',
        mention: senderNumber,
        mode: m.isGroup ? 'Grupo' : 'Privado',
        total
      }),
      mainShortcuts(list),
      senderNumber ? [mentionJid] : []
    )
  }
}
