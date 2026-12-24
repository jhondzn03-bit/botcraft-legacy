import config from '../config.js'
import { formatPairingCode, PAIRING_CODE_LENGTH } from './pairing.js'

export const CODE_STEPS = [
  '1️⃣ Abre WhatsApp en el teléfono del número a vincular.',
  '2️⃣ Toca los 3 puntos (⋮) arriba a la derecha.',
  '3️⃣ Entra a *Dispositivos vinculados*.',
  '4️⃣ Toca *Vincular un dispositivo*.',
  '5️⃣ Elige *Vincular con número de teléfono*.',
  `6️⃣ Escribe los ${PAIRING_CODE_LENGTH} dígitos del código, sin guion.`
].join('\n')

/** Caja bonita con el código de vinculación de 8 dígitos. */
export const codeBox = (code, number) =>
  [
    `╭━━━〔 ${config.botEmoji} VINCULAR DISPOSITIVO 🐦‍⬛ 〕━━━╮`,
    `┃ 🔑 Código: *${formatPairingCode(code)}*`,
    `┃ 📱 Número: +${String(number || config.pairing.number || '').replace(/\D/g, '')}`,
    '┃ ⏳ Caduca en ~60 segundos',
    '╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯',
    '',
    '📲 *Pasos en WhatsApp:*',
    CODE_STEPS
  ].join('\n')

/** Mensaje corto cuando no hay código vigente. */
export const codeMissing = (number) =>
  [
    `╭━━━〔 ${config.botEmoji} CÓDIGO DE VINCULACIÓN 🐦‍⬛ 〕━━━╮`,
    `┃ 📱 Número: +${String(number || config.pairing.number || '').replace(/\D/g, '')}`,
    '┃ 🔴 No hay un código vigente ahora',
    '╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯',
    '',
    'El código de 8 dígitos se genera cuando el bot necesita vincularse.',
    'Para un subbot escribe: *.code 50312345678*',
    '',
    '📲 *Pasos en WhatsApp:*',
    CODE_STEPS
  ].join('\n')
