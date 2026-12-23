import config from '../../config.js'
import { buildAllCategoryMenus, buildCategoryMenu, buildMainMenu } from '../../lib/menu.js'
import { getVisiblePlugins } from '../../lib/plugins.js'
import { bannerContext, getBannerBuffer } from '../../lib/banner.js'
import { sendFlow, supportsButtons } from '../../lib/buttons.js'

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

// El texto del menú y los botones van en UN solo mensaje interactivo, como
// en la referencia. Si el cliente no acepta botones, se manda solo el texto.
const send = async ({ m, conn }, text, buttons = [], mentions = []) => {
  if (!conn) {
    await m.reply(text)
    return
  }

  if (buttons.length && supportsButtons()) {
    try {
      const image = await getBannerBuffer()
      await sendFlow(conn, m.chat, {
        text,
        buttons,
        quoted: m.raw,
        mentions,
        image
      })
      return
    } catch {
      /* cae a texto normal */
    }
  }

  await conn.sendMessage(
    m.chat,
    { text, ...(mentions.length ? { mentions } : {}) },
    { quoted: m.raw }
  )
}

const ownerDigits = () => String(config.owners?.[0]?.number || '').replace(/\D/g, '')

const mainShortcuts = (categories = []) => {
  const visible = (categories || []).filter((category) => category?.commands?.length)
  const buttons = []
  if (visible.length) {
    buttons.push({
      text: '☰ Abrir categorías',
      title: 'Menu categorias',
      sections: [
        {
          title: '🍍 Seleccionar menu',
          rows: visible.map((category) => ({
            title: `${category.emoji || '📁'} ${category.name}`,
            description: `→ ${category.commands.length} comandos disponibles`,
            id: `menu ${category.id}`
          }))
        }
      ]
    })
  }
  buttons.push({ text: '↩ Ver dueño del bot', id: 'owner' })
  if (config.menu.channelUrl) buttons.push({ text: '↗ Canal oficial', url: config.menu.channelUrl })
  if (ownerDigits()) buttons.push({ text: '📞 Contact Owner', url: `https://wa.me/${ownerDigits()}` })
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
  async run(m, { args, prefix, categories, conn, chat }) {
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
        total,
        sectionEmojis: m.isGroup && chat?.menuConfig ? (chat.menuEmojis || []) : []
      }),
      mainShortcuts(list),
      senderNumber ? [mentionJid] : []
    )
  }
}
