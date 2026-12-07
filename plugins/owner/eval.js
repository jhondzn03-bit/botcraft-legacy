export default {
  name: 'eval',
  alias: ['ejecutar'],
  category: 'owner',
  desc: 'Evalúa código JavaScript en el bot (solo propietario)',
  usage: 'eval <código>',
  owner: true,
  cooldown: 1,
  async run(m, { text, conn, db }) {
    if (!text) return m.reply('✏️ Escribe el código.\nEjemplo: *#eval 2 + 2*')
    try {
      const run = new Function('conn', 'm', 'db', 'return (async () => { ' + text + ' })()')
      const result = await run(conn, m, db)
      const output =
        typeof result === 'string'
          ? result
          : JSON.stringify(result, (key, value) => (typeof value === 'bigint' ? value.toString() : value), 2)
      return m.reply(`✅ *Resultado*\n\n${String(output ?? 'undefined').slice(0, 3500)}`)
    } catch (error) {
      return m.reply(`❌ *Error*\n\n${error.message}`)
    }
  }
}
