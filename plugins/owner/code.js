import config from '../../config.js'
import { formatPairingCode, PAIRING_CODE_LENGTH } from '../../lib/pairing.js'
import { readPairingCode } from '../../lib/pairing-code.js'

const STEPS = [
  '1. Abre WhatsApp en el teléfono del número del bot.',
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
    `┃ Número: +${number || config.pairing.number}`,
    `┃ Caduca en ~60 segundos.`,
    '╰········⬣',
    '',
    STEPS
  ].join('\n')

export default {
  name: 'code',
  alias: ['codigo', 'código', 'pairing'],
  category: 'owner',
  desc: 'Muestra el código de vinculación de 8 dígitos y los pasos en WhatsApp',
  usage: 'code',
  owner: true,
  cooldown: 5,
  async run(m, { conn }) {
    const linked = Boolean(conn?.user?.id)
    const number =
      String(conn?.user?.id || '')
        .split(':')[0]
        .replace(/\D/g, '') || config.pairing.number

    if (linked) {
      const info = readPairingCode()
      if (info.code && info.fresh && info.number === number) {
        return m.reply(codeBox(info.code, number))
      }
      return m.reply(
        [
          '✅ El bot ya está conectado a WhatsApp.',
          `┃ Número: +${number}`,
          '',
          'El código de vinculación de 8 dígitos solo se genera cuando el bot',
          'necesita vincularse (cuando no hay sesión guardada).',
          '',
          'Si quieres vincularlo de nuevo:',
          '1. Cierra el bot y borra la carpeta `session` (pide ayuda al dueño).',
          '2. Enciende el bot con `bash scripts/watchdog.sh`.',
          '3. El código aparece aquí con `.code`, en `codigo-vinculacion.txt`',
          '   y en el panel http://localhost:3000 → «Generar código nuevo».',
          '',
          STEPS
        ].join('\n')
      )
    }

    let info = readPairingCode()
    if (!info.code || !info.fresh) {
      const requestCode = globalThis.__botcraftRequestCode
      if (typeof requestCode !== 'function') {
        return m.reply(
          '⚠️ El bot no está vinculado y no se pudo pedir un código ahora.\n' +
            'Reinicia el bot con `bash scripts/watchdog.sh` y vuelve a intentar.'
        )
      }
      try {
        const result = await requestCode()
        if (result?.code) info = { ...info, code: result.code, number: result.number || number, fresh: true }
      } catch (error) {
        return m.reply(`⚠️ No se pudo generar el código: ${error.message}`)
      }
    }

    if (!info.code) return m.reply('⚠️ No se pudo generar el código. Intenta de nuevo en unos segundos.')
    return m.reply(codeBox(info.code, info.number || number))
  }
}
