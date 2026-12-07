import { buildAllCategoryMenus, buildCategoryMenu, buildMainMenu } from '../../lib/menu.js'
import { getVisiblePlugins } from '../../lib/plugins.js'
import { bannerContext } from '../../lib/banner.js'

const send = async ({ m, conn }, text) => {
  const contextInfo = await bannerContext()
  if (!contextInfo) return m.reply(text)
  return conn.sendMessage(m.chat, { text, contextInfo }, { quoted: m.raw })
}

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
      return send(ctx, buildCategoryMenu({ category, prefix }))
    }

    return send(
      ctx,
      buildMainMenu({
        categories: list,
        prefix,
        userName: m.pushName || 'Usuario',
        mode: m.isGroup ? 'Grupo' : 'Privado',
        total
      })
    )
  }
}
