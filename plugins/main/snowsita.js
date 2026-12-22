export default {
  name: 'snowsita',
  alias: ['snow', 'pantalla', 'screen'],
  category: 'main',
  desc: 'Pantalla mini visual conectada con IAs del mundo',
  usage: 'snowsita',
  cooldown: 3,
  async run(m, { prefix }) {
    const screen = [
      '╔══════════════════════════╗',
      '║   🌨️  S N O W S I T A  🌨️   ║',
      '╠══════════════════════════╣',
      '║ 🌐 Conexión global de IA  ║',
      '║ Gemini   : 🟢 en línea    ║',
      '║ OpenAI   : 🟢 en línea    ║',
      '║ Claude   : 🟢 en línea    ║',
      '║ Llama    : 🟢 en línea    ║',
      '║ Mistral  : 🟢 en línea    ║',
      '╠══════════════════════════╣',
      '║ 🧠 Núcleo visual activo   ║',
      '║ 📡 Sync: 100%             ║',
      '╚══════════════════════════╝',
      '',
      `Usa ${prefix}menu para más comandos`
    ].join('\n')

    await m.reply(screen)
  }
}
