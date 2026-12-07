import crypto from 'crypto'
import config from '../config.js'
import { cleanPhoneNumber, isValidPhoneNumber } from './functions.js'

/**
 * Longitud EXACTA del código de vinculación de BOTCRAFT LEGACY.
 * Debe ser siempre 8 (ocho) dígitos, nunca 6.
 */
export const PAIRING_CODE_LENGTH = 8

/**
 * Genera un código numérico de exactamente 8 dígitos.
 * Se excluye el dígito 0 porque el alfabeto de vinculación de WhatsApp
 * (Crockford: 123456789ABCDEFGHJKLMNPQRSTVWXYZ) no lo incluye, y el
 * teléfono deriva la clave a partir del código escrito.
 */
export function generatePairingCode() {
  const digits = '123456789'
  let code = ''
  for (let index = 0; index < PAIRING_CODE_LENGTH; index += 1) {
    code += digits[crypto.randomInt(0, digits.length)]
  }
  if (!isEightDigitCode(code)) throw new Error(`Código de vinculación inválido: ${code}`)
  return code
}

/**
 * Valida que un código tenga exactamente 8 dígitos numéricos.
 */
export function isEightDigitCode(code) {
  return typeof code === 'string' && /^\d{8}$/.test(code)
}

/**
 * Da formato visual al código sin alterar sus dígitos.
 */
export function formatPairingCode(code) {
  const clean = String(code || '').replace(/\s+/g, '')
  if (clean.length !== PAIRING_CODE_LENGTH) return clean
  return `${clean.slice(0, 4)}-${clean.slice(4)}`
}

/**
 * Normaliza el número escrito por el usuario.
 * Acepta +503..., 00503..., 503... y espacios o guiones.
 */
export function normalizePairingNumber(input = '') {
  let number = cleanPhoneNumber(input)
  if (number.startsWith('0') && number.length > 10) number = number.replace(/^0+/, '')
  return number
}

/**
 * Valida que el número incluya código de país y sea utilizable.
 */
export function validatePairingNumber(input = '') {
  const number = normalizePairingNumber(input)
  if (!number) return { valid: false, reason: 'No ingresaste ningún número.' }
  if (!isValidPhoneNumber(number)) {
    return {
      valid: false,
      reason: 'El número no es válido. Incluye el código de país (ej: +50375638328) y sin el símbolo +.'
    }
  }
  if (!config.pairing.validateNumber) return { valid: true, number }
  return { valid: true, number }
}

/**
 * Espera a que el socket de WhatsApp esté abierto para poder pedir el código.
 */
export async function waitForSocketOpen(sock, timeoutMs = 15000) {
  if (sock?.ws?.readyState === 1) return true
  return new Promise((resolve) => {
    let settled = false
    const done = (value) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(value)
    }
    const timer = setTimeout(() => done(false), timeoutMs)
    try {
      sock.ws.once('open', () => done(true))
      sock.ws.once('close', () => done(false))
    } catch {
      done(false)
    }
  })
}
