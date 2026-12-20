import { buildAllCategoryMenus, buildCategoryMenu, buildMainMenu } from '../../lib/menu.js'
import { getVisiblePlugins } from '../../lib/plugins.js'
import { bannerContext } from '../../lib/banner.js'
import { sendButtons } from '../../lib/buttons.js'

const send = async ({ m, conn }, text, buttons = [], mentions = []) => {
  const contextInfo = await bannerContext()
  if (conn && (contextInfo || mentions.length)) {
    await conn.sendMessage(
      m.chat,
      { text, ...(contextInfo ? { contextInfo } : {}), ...(mentions.length ? { mentions } : {}) },
      { quoted: m.raw }
    )
  } else {
    await m.reply(text)
  }

  if (buttons.length && conn) {
    await sendButtons(conn, m.chat, {
      text: '📂 *Accesos rápidos*',
      buttons,
      quoted: m.raw
    })
  }
}

const mainShortcuts = () => [
  { text: '🧰 Herramientas', id: 'menu herramientas' },
  { text: '📥 Descargas', id: 'menu descargas' },
  { text: '🌸 Anime', id: 'menu anime' },
  { text: '🛡️ Admin', id: 'menu admin' },
  { text: '📚 Todas las secciones', id: 'menucat all' }
]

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

    const senderNumber = m.senderNumber || String(m.sender || '').split('@')[0]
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
      mainShortcuts(),
      m.sender ? [m.sender] : []
    )
  }
}
