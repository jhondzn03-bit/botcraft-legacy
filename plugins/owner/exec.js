import { exec } from 'node:child_process'

export default {
  name: 'exec',
  alias: ['shell', 'sh'],
  category: 'owner',
  desc: 'Ejecuta un comando del sistema (solo propietario)',
  usage: 'exec <comando>',
  owner: true,
  cooldown: 2,
  async run(m, { text }) {
    if (!text) return m.reply('✏️ Escribe el comando a ejecutar.\nEjemplo: *#exec npm -v*')
    await m.reply('💻 Ejecutando...')
    exec(text, { timeout: 30000, maxBuffer: 1024 * 1024 }, async (error, stdout, stderr) => {
      const output = [stdout, stderr].filter(Boolean).join('\n').trim()
      const result = output ? output.slice(0, 3500) : 'Sin salida.'
      await m.reply(`💻 *Resultado*\n\n${result}${error ? `\n\n⚠️ Código: ${error.code}` : ''}`)
    })
  }
}
