import config from '../../config.js'

export default {
  name: 'ruletaban',
  alias: ['banrules', 'reglasban'],
  category: 'group',
  desc: 'Muestra las reglas de expulsión del grupo',
  usage: 'ruletaban',
  admin: true,
  group: true,
  cooldown: 4,
  async run(m) {
    const text = [
      `📋 *REGLAS DE EXPULSIÓN — ${config.botName}*`,
      '',
      '1️⃣ Spam o flood → expulsión.',
      '2️⃣ Enlaces no autorizados → expulsión.',
      '3️⃣ Faltas de respeto → advertencia y luego expulsión.',
      '4️⃣ Contenido inapropiado → expulsión inmediata.',
      '5️⃣ Los administradores pueden aplicar excepciones.',
      '',
      'Usa *.kick @usuario* para expulsar.'
    ].join('\n')
    return m.reply(text)
  }
}
