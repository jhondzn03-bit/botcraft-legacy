import { getByCategory } from '../../lib/plugins.js'

export default {
  name: 'multijuegos',
  alias: ['menujuegos', 'juegosmenu'],
  category: 'extras',
  desc: 'Muestra el menú de todos los juegos disponibles',
  usage: 'multijuegos',
  cooldown: 3,
  async run(m, ctx = {}) {
    const prefix = Array.isArray(ctx.prefix) ? ctx.prefix[0] : (ctx.prefix || '.')
    const list = getByCategory('juegos')
    if (!list.length) return m.reply('🎮 Todavía no hay juegos cargados.')
    const lines = list.map((plugin) => `│˚.🎮 ${prefix}${plugin.name} — ${plugin.desc}`)
    return m.reply(
      [
        '╭─ ୨୧ 𝐄𝐱𝐭𝐫𝐚𝐬 ‹𝟹  ─ ─ ╮',
        ...lines,
        '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯',
        '',
        `Total: ${list.length} juegos`
      ].join('\n')
    )
  }
}
