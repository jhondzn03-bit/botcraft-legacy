import path from 'path'
import fs from 'fs-extra'
import config from '../config.js'
import { log } from './print.js'

const DEFAULT_DATA = () => ({
  users: {},
  chats: {},
  sorteos: {},
  settings: {
    prefix: null,
    maintenance: false,
    // 'public' = todos usan los comandos · 'self' = solo el propietario.
    mode: 'public',
    banner: null,
    brand: {},
    autoread: false,
    createdAt: Date.now()
  },
  stats: {
    messages: 0,
    commands: 0,
    since: Date.now()
  }
})

const CHAT_DEFAULTS = () => ({
  antilink: config.defaults.antilink,
  antilinkAction: config.defaults.antilinkAction,
  antispam: config.defaults.antispam,
  welcome: config.defaults.welcome,
  goodbye: config.defaults.goodbye,
  onlyAdmin: config.defaults.onlyAdmin,
  nsfw: false,
  antiarabes: false,
  detect: false,
  muted: false,
  mutedUsers: [],
  warns: {},
  welcomeText: null,
  goodbyeText: null,
  stickers: {},
  disabled: [],
  menuConfig: false,
  menuEmojis: []
})

class Database {
  constructor(file) {
    this.file = file
    this.data = null
    this.saveTimer = null
    this.reading = false
    this.writing = false
  }

  async read() {
    if (this.reading) return this.data
    this.reading = true
    try {
      await fs.ensureDir(path.dirname(this.file))
      if (await fs.pathExists(this.file)) {
        const raw = await fs.readFile(this.file, 'utf8')
        let parsed = {}
        try {
          parsed = JSON.parse(raw || '{}')
        } catch {
          log.warn(`Base de datos corrupta, se crea una nueva: ${this.file}`)
          await fs.copy(this.file, `${this.file}.broken-${Date.now()}`).catch(() => {})
          parsed = {}
        }
        const base = DEFAULT_DATA()
        this.data = {
          ...base,
          ...parsed,
          users: parsed.users || {},
          chats: parsed.chats || {},
          sorteos: parsed.sorteos || {},
          settings: { ...base.settings, ...(parsed.settings || {}) },
          stats: { ...base.stats, ...(parsed.stats || {}) }
        }
      } else {
        this.data = DEFAULT_DATA()
        await this.write()
      }
      return this.data
    } finally {
      this.reading = false
    }
  }

  async write() {
    if (this.writing) return
    this.writing = true
    try {
      await fs.ensureDir(path.dirname(this.file))
      const tmp = `${this.file}.tmp`
      await fs.writeFile(tmp, JSON.stringify(this.data, null, 1))
      await fs.move(tmp, this.file, { overwrite: true })
    } finally {
      this.writing = false
    }
  }

  scheduleSave(delay = 8000) {
    if (this.saveTimer) return
    this.saveTimer = setTimeout(async () => {
      this.saveTimer = null
      try {
        await this.write()
      } catch (error) {
        log.error(`No se pudo guardar la base de datos: ${error.message}`)
      }
    }, delay)
    if (typeof this.saveTimer.unref === 'function') this.saveTimer.unref()
  }

  async flush() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer)
      this.saveTimer = null
    }
    try {
      await this.write()
    } catch (error) {
      log.error(`No se pudo guardar la base de datos: ${error.message}`)
    }
  }

  user(jid) {
    const id = String(jid || '').split('@')[0].split(':')[0]
    if (!this.data.users[id]) {
      this.data.users[id] = {
        jid,
        name: '',
        xp: 0,
        warns: 0,
        banned: false,
        createdAt: Date.now()
      }
    }
    return this.data.users[id]
  }

  chat(jid) {
    if (!this.data.chats[jid]) {
      this.data.chats[jid] = { ...CHAT_DEFAULTS(), jid, createdAt: Date.now() }
    } else {
      this.data.chats[jid] = { ...CHAT_DEFAULTS(), ...this.data.chats[jid], jid }
      if (!this.data.chats[jid].warns) this.data.chats[jid].warns = {}
    }
    return this.data.chats[jid]
  }

  get prefix() {
    return this.data.settings.prefix || config.prefix
  }

  async reset(chatJid) {
    if (chatJid) {
      this.data.chats[chatJid] = { ...CHAT_DEFAULTS(), createdAt: Date.now() }
    } else {
      this.data = DEFAULT_DATA()
    }
    await this.write()
  }
}

export const db = new Database(path.join(config.dataDir, 'database.json'))

export async function initDatabase() {
  await db.read()
  db.data.settings.prefix = db.data.settings.prefix || null

  // La bienvenida ya no viene activada: solo se envía después de .welcome on.
  // Se apaga una sola vez en los chats que la tenían encendida por el valor
  // predeterminado anterior.
  if (!db.data.settings.welcomeOffDefault) {
    for (const chat of Object.values(db.data.chats || {})) {
      chat.welcome = false
    }
    db.data.settings.welcomeDefault = true
    db.data.settings.welcomeOffDefault = true
    await db.write()
  }

  return db
}

export { CHAT_DEFAULTS }
export default db
