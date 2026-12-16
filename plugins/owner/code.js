import config from '../../config.js'
import { formatPairingCode, PAIRING_CODE_LENGTH } from '../../lib/pairing.js'
import { readPairingCode } from '../../lib/pairing-code.js'
import { cleanNumber, setPending, subCode } from '../../lib/subbots.js'

const STEPS = (code, number) =>
  [
    '1. Abre WhatsApp en el teléfono de ese número.',
    '2. Toca los 3 puntos (⋮) arriba a la derecha.',
    '3. Entra a *Dispositivos vinculados*.',
    '4. Toca *Vincular un dispositivo*.',
    '5. Elige *Vincular con número de teléfono*.',
    `6. Escribe los ${PAIRING_CODE_LENGTH} dígitos del código, sin guion.`
  ].join('\n')

const codeBox = (code, number) =>
  [
    '╭········「 🔐 CÓDIGO DE VINCULACIÓN 」········',
    `┃ Código: *${formatPairingCode(code)}*`,
    `┃ Número: +${number}`,
    `┃ Caduca en ~60 segundos.`,
    '╰········⬣',
    '',
    STEPS(code, number)
  ].join('\n')

const mainNumber = () =>
  String(config.pairing.number || '').replace(/\D/g, '') ||
  String(globalThis.__botcraft?.sock?.user?.id || '').split(':')[0].replace(/\D/g, '')

export default {
  name: 'code',
  alias: ['codigo', 'código', 'pairing', 'subcode', 'vincular'],
  category: 'subbots',
  desc: 'Genera al instante un código para vincular un subbot: .code 50312345678 (o .code con tu propio número)',
  usage: 'code [número]',
  cooldown: 3,
  async run(m, { conn, text }) {
    let raw = String(text || '').trim()
    if (!raw) {
      const sender = String(m.senderNumber || '').replace(/\D/g, '')
      if (sender.length >= 8 && sender.length <= 15 && sender !== mainNumber()) {
        raw = sender
      }
    }

    if (raw) {
      let number
      try {
        number = cleanNumber(raw)
      } catch (error) {
        return m.reply(`⚠️ ${error.message}\n\nUso: *.code 50312345678*`)
      }

      // Si el número es el mismo bot principal, se muestra su código normal.
      if (number !== mainNumber()) {
        try {
          const res = await subCode(number, conn)
          if (res.code) {
            const sent = await m.reply(codeBox(res.code, res.number))
            setPending(res.number, sent?.key)
            return
          }
          if (res.connected) return m.reply(`✅ El subbot *+${res.number}* ya está conectado.`)
          if (String(res.status).startsWith('error')) {
            return m.reply(`⚠️ No pude generar el código: ${String(res.status).slice(0, 140)}`)
          }
          return m.reply(`🤖 Subbot *+${res.number}*: ${res.status}`)
        } catch (error) {
          return m.reply(`⚠️ ${String(error.message || error).slice(0, 150)}`)
        }
      }
    }

    // Sin número: se muestra el código de vinculación del bot principal.
    const linked = Boolean(conn?.user?.id)
    if (!linked) {
      let info = readPairingCode()
      if (!info.code || !info.fresh) {
        const requestCode = globalThis.__botcraftRequestCode
        if (typeof requestCode === 'function') {
          try {
            const result = await requestCode()
            if (result?.code) info = { ...info, code: result.code, number: result.number, fresh: true }
          } catch (error) {
            return m.reply(`⚠️ No se pudo generar el código: ${error.message}`)
          }
        }
      }
      if (info.code) return m.reply(codeBox(info.code, info.number || mainNumber()))
    }

    return m.reply(
      [
        '🔑 *Uso:* escribe el número que quieres vincular como subbot.',
        'Ejemplo: *.code 50312345678*',
        '',
        'También puedes escribir solo *.code* y uso tu propio número.',
        'El código se genera al instante y caduca en ~60 segundos.'
      ].join('\n')
    )
  }
}
