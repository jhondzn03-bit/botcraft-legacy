/**
 * Economía simple: monedas en cartera y banco por usuario.
 * Se guarda en db.data.users[numero] (coins, bank, lastDaily, lastWork).
 */
import { db } from './database.js'

export const CURRENCY = '🪙'

export const economyOf = (jid) => {
  const user = db.user(jid)
  user.coins = Math.max(0, Math.floor(Number(user.coins) || 0))
  user.bank = Math.max(0, Math.floor(Number(user.bank) || 0))
  user.lastDaily = Number(user.lastDaily) || 0
  user.lastWork = Number(user.lastWork) || 0
  return user
}

export const totalOf = (user) => Number(user.coins || 0) + Number(user.bank || 0)

export const parseAmount = (value, max = Infinity) => {
  const raw = String(value || '').toLowerCase().trim()
  if (!raw) return null
  if (['all', 'todo', 'todos', 'max'].includes(raw)) return Math.floor(max)
  const clean = raw.replace(/[^\d]/g, '')
  if (!clean) return null
  const amount = Number(clean)
  if (!Number.isFinite(amount) || amount <= 0) return null
  return Math.floor(amount)
}

export const formatCoins = (value) => Number(value || 0).toLocaleString('es-ES')

export const waitTime = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  if (hours) return `${hours}h ${minutes}m`
  if (minutes) return `${minutes}m ${seconds}s`
  return `${seconds}s`
}
