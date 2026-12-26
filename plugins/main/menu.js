import moment from 'moment-timezone'
import config from '../../config.js'
import {
  buildAllCategoryMenus,
  buildMainMenu,
  buildSenkuCategoryPage,
  buildSenkuHeader,
  findCategory,
  mergeSenkuCategories,
  senkuCategoryRows
} from '../../lib/menu.js'
import { getVisiblePlugins } from '../../lib/plugins.js'
import { bannerContext, getBannerBuffer } from '../../lib/banner.js'
import { sendFlow, supportsButtons } from '../../lib/buttons.js'

// ─── Menú interactivo estilo SENKU ───────────────────────────────
const SENKU_VIDEOS = [
  'https://files.catbox.moe/vgmwfj.mp4',
  'https://files.catbox.moe/vgmwfj.mp4'
]

let fkontakCache
const makeFkontak = async () => {
  if (fkontakCache !== undefined) return fkontakCache
  try {
    const res = await fetch('https://files.catbox.moe/kjg1hi.jpg')
    const thumb = Buffer.from(await res.arrayBuffer())
    fkontakCache = {
      key: { participants: '0@s.whatsapp.net', remoteJid: 'status@broadcast', fromMe: false, id: 'Cuervo' },
      message: { locationMessage: { name: 'Cuervo Géminis', jpegThumbnail: thumb } },
      participant: '0@s.whatsapp.net'
    }
  } catch {
    fkontakCache = null
  }
  return fkontakCache
}

/**
 * Envía el menú principal como SENKU-BOT: video de cabecera, contacto falso
 * y lista interactiva single_select con las categorías. Si el cliente o la
 * conexión no aceptan ese formato, devuelve false para usar el menú normal.
 */
const sendSenkuMenu = async ({ m, conn }, { headerText, footerText, categories, prefix }) => {
  if (!conn || typeof conn.relayMessage !== 'function' || !conn.user) return false
  const userJid = conn.user.jid || conn.user.id
  if (!userJid || typeof conn.waUploadToServer !== 'function') return false
  try {
    const { prepareWAMessageMedia, generateWAMessageFromContent } = await import('yo-soy-yo-baileys')
    const fkontak = (await makeFkontak()) || m.raw
    const rows = senkuCategoryRows(categories, prefix)
    const videoUrl = SENKU_VIDEOS[Math.floor(Math.random() * SENKU_VIDEOS.length)]
    const mediaHeader = await prepareWAMessageMedia(
      { video: { url: videoUrl }, gifPlayback: false },
      { upload: conn.waUploadToServer }
    )
    const interactiveMessage = {
      body: { text: `${headerText}\n\n *Elige una categoría para continuar:*` },
      footer: { text: footerText },
      header: {
        title: ' MENÚ PRINCIPAL',
        hasMediaAttachment: true,
        videoMessage: mediaHeader.videoMessage
      },
      nativeFlowMessage: {
        buttons: [
          {
            name: 'single_select',
            buttonParamsJson: JSON.stringify({
              title: ' Categorías disponibles',
              sections: [{ title: ' Cuervo Géminis', rows }]
            })
          }
        ],
        messageParamsJson: ''
      }
    }
    const msgSend = generateWAMessageFromContent(
      m.chat,
      { viewOnceMessage: { message: { interactiveMessage } } },
      { userJid, quoted: fkontak }
    )
    await conn.relayMessage(m.chat, msgSend.message, { messageId: msgSend.key.id })
    return true
  } catch {
    return false
  }
}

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
          title: '🐦‍⬛ Seleccionar menu',
          rows: visible.map((category) => ({
            title: `${category.emoji || '📁'} ${category.name}`,
            description: `→ ${category.commands.length} comandos disponibles`,
            id: `menu ${category.id}`
          }))
        }
      ]
    })
  }
  buttons.push({ text: '🕶️ Ver dueño del bot', id: 'owner' })
  if (config.menu.channelUrl) buttons.push({ text: '↗ Canal oficial', url: config.menu.channelUrl })
  if (ownerDigits()) buttons.push({ text: '📞 Contact Owner', url: `https://wa.me/${ownerDigits()}` })
  return buttons
}

const categoryShortcuts = () => [
  { text: '🖤 Menú principal', id: 'menu' },
  { text: '🌑 Directorio', id: 'menucat' },
  { text: '♊ Todas las secciones', id: 'menucat all' }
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
    // Categorías del bot + comandos portados de SENKU, igual que su menú.
    const allCategories = mergeSenkuCategories(categories, global.senkuCommands || [])
    const total = allCategories.reduce((sum, category) => sum + (category.commands?.length || 0), 0)
    const list = allCategories.filter((category) => category.commands.length)

    if (option === 'all' || option === 'todo') {
      return send(ctx, buildAllCategoryMenus({ categories: list, prefix }))
    }

    if (option) {
      const category =
        findCategory(allCategories, option) ||
        allCategories.find((item) => item.id === option || item.name.toLowerCase() === option)
      if (!category) {
        const names = list.map((item) => `• ${prefix}menu ${item.id}`).join('\n')
        return m.reply(`❌ No existe la categoría *${option}*.\n\n${names}`)
      }
      return send(ctx, buildSenkuCategoryPage({ category, prefix }), categoryShortcuts())
    }

    const senderJid = String(m.sender || '').replace(/:\d+@/, '@')
    const senderNumber = senderJid.split('@')[0] || m.senderNumber || ''
    const mentionJid = senderJid.includes('@') ? senderJid : `${senderNumber}@s.whatsapp.net`

    // Menú principal estilo SENKU: video + single_select de categorías.
    const role =
      conn?.user?.jid && global.conn?.user?.jid && conn.user.jid === global.conn.user.jid
        ? '🤖 𝔅𝔬𝔱 𝔓𝔯𝔦𝔫𝔠𝔦𝔭𝔞𝔩'
        : '🤖 𝒮𝓊𝒷 𝐵𝑜𝓉'
    global.namecanal = 'CUERVO GÉMINIS BOT 🐦‍⬛♊'
    global.canal = config.menu.channelUrl
    global.idcanal = '120363399729727124@newsletter'
    const headerText = buildSenkuHeader({
      botName: config.botName,
      role,
      time: moment.tz('America/Bogota').format('HH:mm:ss'),
      date: moment.tz('America/Bogota').format('DD/MM/YYYY'),
      channelName: global.namecanal,
      channelUrl: global.canal
    })
    const sent = await sendSenkuMenu(ctx, {
      headerText,
      footerText: `🖤 ${config.botName} 🐦‍⬛♊`,
      categories: list,
      prefix
    })
    if (sent) return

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
