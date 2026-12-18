import { addSub, setPending } from '../../lib/subbots.js'
import { targetNumber } from '../../lib/functions.js'

const stepsText = (res) =>
  [
    '🛠️ *VINCULAR SUBBOT*',
    '',
    `📱 Número: *+${res.number}*`,
    `🔑 Código: *${res.code}*`,
    '',
    '📲 *Cómo conectar:*',
    '1️⃣ Abre WhatsApp en ese número.',
    '2️⃣ Ve a *Ajustes* > *Dispositivos vinculados*.',
    '3️⃣ Toca *Vincular con número de teléfono*.',
    `4️⃣ Escribe el código: *${res.code}*`,
    '',
    '⏳ El código vence en 1 minuto.'
  ].join('\n')

export default {
  name: 'addsub',
  alias: ['subbot', 'subadd', 'nuevosub'],
  category: 'subbots',
  owner: true,
  desc: 'Agrega un subbot y genera su código: .addsub 50312345678',
  usage: 'addsub 50312345678',
  cooldown: 3,
  async run(m, { conn, text, metadata }) {
    const number = targetNumber(m, text, metadata)
    if (!number) return m.reply('Uso: *.addsub 50312345678*')
    try {
      const res = await addSub(number, conn)
      if (res.code) {
        const sent = await m.reply(stepsText(res))
        setPending(res.number, sent?.key)
        return
      }
      if (res.connected) return m.reply(`✅ El subbot *+${res.number}* ya está conectado.`)
      return m.reply(`🔗 Subbot *+${res.number}*: ${res.status}`)
    } catch (error) {
      return m.reply(`⚠️ ${String(error.message || error).slice(0, 150)}`)
    }
  }
}
