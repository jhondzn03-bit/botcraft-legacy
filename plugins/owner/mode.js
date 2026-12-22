import config from '../../config.js'

const SELF_OPTIONS = ['self', 'privado', 'private', 'soloowner', 'owner']
const PUBLIC_OPTIONS = ['public', 'publico', 'público', 'todos', 'abierto']

export default {
  name: 'mode',
  alias: ['modo', 'self', 'public'],
  category: 'owner',
  desc: 'Cambia entre modo público (todos usan el bot) y modo self (solo el propietario)',
  usage: 'mode self | mode public',
  owner: true,
  cooldown: 0,
  async run(m, { args, text, prefix, db }) {
    const option = String(args[0] || text || '').trim().toLowerCase()
    const current = db.data.settings.mode === 'self' ? 'self' : 'public'
    const p = prefix || config.prefix[0] || '.'

    if (!option) {
      return m.reply(
        [
          '╭········「 🔐 MODO DEL BOT 」········',
          `┃ Estado: ${current === 'self' ? '🔒 *self* (solo propietario)' : '🌍 *public* (todos)'}`,
          '╰········⬣',
          '',
          '▸ Modo self: solo el propietario usa los comandos.',
          '▸ Modo public: todos pueden usar los comandos.',
          '',
          `▸ *${p}mode self*`,
          `▸ *${p}mode public*`
        ].join('\n')
      )
    }

    const self = SELF_OPTIONS.includes(option)
    const pub = PUBLIC_OPTIONS.includes(option)
    if (!self && !pub) {
      return m.reply(`❌ Opción inválida: *${option}*\n\nUsa: *${p}mode self* o *${p}mode public*`)
    }

    db.data.settings.mode = self ? 'self' : 'public'
    await db.write()
    return m.reply(
      self
        ? '🔒 *Modo self activado*\n\nSolo el propietario puede usar los comandos del bot.'
        : '🌍 *Modo público activado*\n\nTodos pueden usar los comandos del bot.'
    )
  }
}
