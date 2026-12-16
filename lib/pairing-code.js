/**
 * Guarda el código de vinculación vigente en codigo-vinculacion.txt para que
 * el comando .code (y quien mire el archivo) pueda verlo sin buscar en la consola.
 */
import fs from 'fs-extra'
import path from 'path'
import { PAIRING_CODE_LENGTH, formatPairingCode, isEightDigitCode } from './pairing.js'

export const PAIRING_CODE_FILE = path.resolve('codigo-vinculacion.txt')

/** Escribe el código generado junto con el número y la marca de tiempo. */
export const savePairingCode = (code, number = '', at = Date.now()) => {
  const clean = String(code || '').replace(/[^0-9A-Za-z]/g, '')
  if (!clean) return null
  const body = [
    formatPairingCode(clean),
    String(number || '').replace(/\D/g, ''),
    String(Number(at) || Date.now())
  ].join('\n')
  try {
    fs.writeFileSync(PAIRING_CODE_FILE, `${body}\n`, 'utf8')
    return readPairingCode()
  } catch {
    return null
  }
}

/** Lee el último código guardado. */
export const readPairingCode = () => {
  try {
    const [first = '', number = '', at = '0'] = fs.readFileSync(PAIRING_CODE_FILE, 'utf8').split(/\r?\n/)
    const digits = String(first).replace(/\D/g, '')
    const code = isEightDigitCode(digits) && digits.length === PAIRING_CODE_LENGTH ? digits : ''
    return {
      code,
      number: String(number).replace(/\D/g, ''),
      at: Number(at) || 0,
      fresh: Boolean(code) && Date.now() - (Number(at) || 0) < 55000
    }
  } catch {
    return { code: '', number: '', at: 0, fresh: false }
  }
}
