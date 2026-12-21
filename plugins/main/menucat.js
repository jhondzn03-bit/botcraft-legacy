import config from '../../config.js'
import {
  buildAllCategoryMenus,
  buildCatalog,
  buildCategoryPage,
  buildOwnerPage,
  categoryStats,
  findCategory,
  normalizeMenu,
  splitMessage
} from '../../lib/menu.js'
import { sendMenu } from '../../lib/buttons.js'

const enviar = async ({ m, conn, prefix }, truth, { buttons = false } = {}) => {
  const parts = splitMessage(normalizeMenu(truth))
  for (let index = 0; index < parts.length; index += 1) {
    const last = index === parts.length - 1
    if (last && buttons) {
      await sendMenu(conn, m.chat, parts[index], { prefix, quoted: m.raw })
    } else {
      await conn.sendMessage(m.chat, { text: parts[index] }, { quoted: m.raw })
    }
  }
}

const runMenu = async (m, { args, conn, prefix, categories, isOwner }) => {
    const option = String(args[0] || '').trim().toLowerCase()
    const visible = categories.filter((category) => category.commands.length)

    if (!option) {
      const catalog = buildCatalog({
        categories,
        prefix,
        userName: m.pushName || 'Usuario',
        mode: m.isGroup ? 'Grupo' : 'Privado'
      })
      return enviar({ m, conn, prefix }, catalog, { buttons: true })
    }

    if (option === 'all' || option === 'todo' || option === 'todos') {
      const texto = buildAllCategoryMenus({ categories, prefix })
      return conn.sendMessage(m.chat, { text: texto }, { quoted: m.raw })
    }

    const category = findCategory(visible, option)
    if (!category) {
      const stats = categoryStats(categories)
      return m.reply(
        [
          `❌ No existe la sección *${option}*.`,
          '',
          `📚 Este bot tiene *${stats.categories}* secciones reales (${stats.commands} comandos):`,
          ...visible.map(
            (item) => `▸ *${prefix}menucat ${item.id}* · ${item.name} (${item.commands.length})`
          ),
          '',
          `_No se muestran secciones vacías ni comandos que no existan._`
        ].join('\n')
      )
    }

    if (category.id === 'owner') {
      if (!isOwner) return m.reply(config.messages.onlyOwner)
      return enviar(
        { m, conn, prefix },
        buildOwnerPage({ category, prefix, isOwner }),
        { buttons: false }
      )
    }

    return enviar(
      { m, conn, prefix },
      buildCategoryPage({ category, prefix, total: visible.length }),
      { buttons: true }
    )
}

export default {
  name: 'menucat',
  alias: ['menucats', 'secciones', 'categorias', 'categorías'],
  category: 'main',
  desc: 'Directorio del bot por secciones, con conteos reales y menú owner',
  usage: 'menucat | menucat <sección> | menucat all',
  cooldown: 3,
  async run(m, context) {
    try {
      return await runMenu(m, context)
    } catch (error) {
      console.error('[menucat]', error)
      return m.reply(`⚠️ No pude generar el menú: ${error.message}`)
    }
  }
}
