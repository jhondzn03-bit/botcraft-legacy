import config from '../../config.js'
import {
  CATEGORIES,
  getByCategory,
  getPlugin,
  getPluginList,
  reloadPlugin
} from '../../lib/plugins.js'
import path from 'path'

export default {
  name: 'plugins',
  alias: ['plugin', 'sistema'],
  category: 'sistema',
  desc: 'Lista los plugins y permite activarlos o desactivarlos en el chat',
  usage: 'plugins [list|info <comando>|on <comando>|off <comando>|reload <comando>]',
  cooldown: 3,
  async run(m, { args, chat, isOwner, isAdmin }) {
    const [action = 'list', target = ''] = args
    const list = getPluginList()

    if (action === 'list') {
      const lines = CATEGORIES.map(
        (category) => `${category.emoji} *${category.name}*: ${getByCategory(category.id).length}`
      )
      const disabled = chat?.disabled?.length ? chat.disabled.join(', ') : 'ninguno'
      return m.reply(
        [
          `⚙️ *SISTEMA DE PLUGINS — ${config.botName}*`,
          '',
          ...lines,
          '',
          `📦 Total: *${list.length}* plugins`,
          `🚫 Desactivados aquí: ${disabled}`,
          '',
          `Usa: *plugins info <comando>*`
        ].join('\n')
      )
    }

    if (action === 'info') {
      if (!target) return m.reply('✏️ Indica el comando: *plugins info menu*')
      const plugin = getPlugin(target)
      if (!plugin) return m.reply(`❌ No existe el comando *${target}*.`)
      return m.reply(
        [
          `⚙️ *PLUGIN — ${config.botName}*`,
          '',
          `📌 Nombre : *${plugin.name}*`,
          `🔗 Alias  : ${plugin.alias.length ? plugin.alias.join(', ') : 'ninguno'}`,
          `🗂️ Categoría: ${plugin.category}`,
          `📝 Descripción: ${plugin.desc}`,
          `🔧 Uso    : ${config.prefix[0]}${plugin.usage}`,
          `👑 Owner  : ${plugin.owner ? 'sí' : 'no'}`,
          `🛡️ Admin  : ${plugin.admin ? 'sí' : 'no'}`,
          `👥 Grupo  : ${plugin.group ? 'sí' : 'no'}`,
          `📄 Archivo: ${path.basename(plugin.file)}`
        ].join('\n')
      )
    }

    if (!isOwner && !isAdmin) return m.reply(config.messages.onlyAdmin)

    if (action === 'on' || action === 'off') {
      if (!m.isGroup) return m.reply(config.messages.onlyGroup)
      if (!target) return m.reply(`✏️ Indica el comando: *plugins ${action} sticker*`)
      const plugin = getPlugin(target)
      if (!plugin) return m.reply(`❌ No existe el comando *${target}*.`)
      if (plugin.category === 'owner' || plugin.name === 'plugins') {
        return m.reply('🚫 Ese plugin es esencial y no se puede desactivar.')
      }
      chat.disabled = chat.disabled || []
      if (action === 'off') {
        if (!chat.disabled.includes(plugin.name)) chat.disabled.push(plugin.name)
        return m.reply(`🚫 Plugin *${plugin.name}* desactivado en este grupo.`)
      }
      chat.disabled = chat.disabled.filter((name) => name !== plugin.name)
      return m.reply(`✅ Plugin *${plugin.name}* activado en este grupo.`)
    }

    if (action === 'reload') {
      if (!isOwner) return m.reply(config.messages.onlyOwner)
      if (!target) return m.reply('✏️ Indica el comando: *plugins reload sticker*')
      const plugin = getPlugin(target)
      if (!plugin) return m.reply(`❌ No existe el comando *${target}*.`)
      const ok = await reloadPlugin(plugin.file)
      return m.reply(ok ? `♻️ Plugin *${plugin.name}* recargado.` : `❌ No se pudo recargar *${plugin.name}*.`)
    }

    return m.reply('✏️ Acciones: *list*, *info*, *on*, *off*, *reload*')
  }
}
