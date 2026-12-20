import fs from 'fs-extra'
import path from 'path'
import config from '../config.js'
import { isOwner } from './functions.js'
import { categoryIds, getPlugin, reloadPlugin } from './plugins.js'
import { pushFiles } from './git-deploy.js'

// ── Sesiones de "pega el código y lo subo" (.crearcmd) ─────────────
const SESSION_TTL = 10 * 60 * 1000
const sessions = new Map()

const keyOf = (m) => `${m.chat}:${m.senderNumber || m.sender || 'user'}`

export const openUploadSession = (m, data = {}) => {
  sessions.set(keyOf(m), { ...data, at: Date.now() })
}

export const getUploadSession = (m) => {
  const key = keyOf(m)
  const session = sessions.get(key)
  if (!session) return null
  if (Date.now() - session.at > SESSION_TTL) {
    sessions.delete(key)
    return null
  }
  return session
}

export const closeUploadSession = (m) => sessions.delete(keyOf(m))

// ── Rutas permitidas ───────────────────────────────────────────────
const FORBIDDEN = [
  '.git',
  'node_modules',
  'session',
  'data',
  'tmp',
  'backups',
  'logs',
  'deploy',
  'database',
  'database_data'
]

const PROTECTED = ['package.json', 'package-lock.json', '.env', '.env.example', '.gitignore']

/**
 * Normaliza y valida una ruta relativa dentro del proyecto.
 * Devuelve null si es peligrosa o apunta a una carpeta prohibida.
 */
export const safeRelativePath = (raw = '') => {
  let value = String(raw || '').trim().replace(/\\/g, '/')
  value = value.replace(/^\.?\//, '').replace(/\/+$/, '')
  if (!value) return null
  if (/^[a-zA-Z]:/.test(value) || value.startsWith('/')) return null
  const parts = value.split('/')
  if (parts.some((part) => !part || part === '.' || part === '..')) return null
  if (parts.some((part) => part.startsWith('.'))) return null
  if (FORBIDDEN.includes(parts[0]) || parts[0].startsWith('session')) return null
  if (parts.length === 1 && PROTECTED.includes(parts[0])) return null
  if (value.length > 180) return null
  return parts.join('/')
}

export const cleanName = (raw = '') =>
  String(raw || '')
    .split(/\s+/)[0]
    .replace(/^[!/.#]+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')

/** Quita las ``` de los bloques de código y espacios sobrantes. */
export const extractCode = (text = '') => {
  let value = String(text || '').trim()
  const fenced = value.match(/```(?:js|javascript|mjs|cjs)?\s*\n?([\s\S]*?)```/i)
  if (fenced) value = fenced[1].trim()
  else if (value.startsWith('```')) value = value.replace(/^```\w*\s*\n?/, '').trim()
  return value
}

export const looksLikeCode = (text = '') => {
  const code = extractCode(text)
  if (!code) return false
  return /export\s+default\s+[\{a-zA-Z]|module\.exports\s*=/.test(code)
}

export const codeInfo = (text = '') => {
  const code = extractCode(text)
  const nameMatch = code.match(/\bname\s*:\s*['"`]([^'"`]+)['"`]/)
  const categoryMatch = code.match(/\bcategory\s*:\s*['"`]([^'"`]+)['"`]/)
  const name = nameMatch ? cleanName(nameMatch[1]) : ''
  const rawCategory = categoryMatch ? String(categoryMatch[1]).trim().toLowerCase() : ''
  const category = categoryIds.includes(rawCategory) ? rawCategory : ''
  return { code, name, category }
}

/**
 * Guarda un plugin .js en plugins/<categoría>/<nombre>.js, lo recarga en
 * caliente y lo sube a GitHub. Devuelve { ok, file, detail }.
 */
export const savePluginCode = async (
  rawCode,
  { name: suggestedName = '', category: suggestedCategory = '', message } = {}
) => {
  const info = codeInfo(rawCode)
  const code = info.code
  if (!code || !looksLikeCode(code)) {
    return { ok: false, detail: 'El texto no parece un comando (falta export default { ... }).' }
  }

  const pluginName = cleanName(suggestedName) || info.name
  if (!pluginName) {
    return { ok: false, detail: "No encontré el campo name: '...' dentro del código." }
  }
  const rawCategory = suggestedCategory || info.category || 'main'
  const category = categoryIds.includes(rawCategory) ? rawCategory : 'main'
  const relative = `plugins/${category}/${pluginName}.js`
  const absolute = path.resolve(relative)

  const existing = getPlugin(pluginName)
  if (existing && path.resolve(existing.file) !== absolute) {
    return {
      ok: false,
      detail: `Ya existe el comando *${pluginName}* en ${path.relative(process.cwd(), existing.file)}. Elige otro nombre.`
    }
  }

  await fs.ensureDir(path.dirname(absolute))
  const previous = (await fs.pathExists(absolute)) ? await fs.readFile(absolute, 'utf8') : null
  await fs.writeFile(absolute, `${code.trimEnd()}\n`, 'utf8')

  const reloaded = await reloadPlugin(absolute)
  if (!reloaded) {
    // El código no es válido: se restaura el archivo anterior.
    if (previous !== null) await fs.writeFile(absolute, previous, 'utf8')
    else await fs.remove(absolute).catch(() => {})
    return {
      ok: false,
      file: relative,
      detail: 'El código tiene un error y no se pudo cargar. Revisa la sintaxis (y que el nombre no esté repetido).'
    }
  }

  const push = await pushFiles([relative], message || `feat: comando ${pluginName} creado desde WhatsApp`)
  return {
    ok: push.ok,
    file: relative,
    reloaded: true,
    pushed: Boolean(push.pushed),
    sha: push.sha,
    detail: push.ok ? '' : push.detail
  }
}

/**
 * Guarda cualquier archivo (documento, imagen, texto) y lo sube a GitHub.
 * Devuelve { ok, file, detail }.
 */
export const saveAnyFile = async (relativePath, content, { message } = {}) => {
  const relative = safeRelativePath(relativePath)
  if (!relative) {
    return { ok: false, detail: 'Ruta no permitida. Usa una carpeta como plugins/extras/ o assets/.' }
  }
  const absolute = path.resolve(relative)
  await fs.ensureDir(path.dirname(absolute))
  await fs.writeFile(absolute, content)

  let reloaded = false
  if (relative.startsWith('plugins/') && relative.endsWith('.js')) {
    reloaded = await reloadPlugin(absolute)
  }

  const push = await pushFiles([relative], message || `feat: subir ${relative} desde WhatsApp`)
  return {
    ok: push.ok,
    file: relative,
    reloaded,
    pushed: Boolean(push.pushed),
    sha: push.sha,
    detail: push.ok ? '' : push.detail
  }
}

/**
 * Detecta si el usuario está en modo "pega el código" y guarda el comando.
 * Se llama desde handler.js antes de buscar comandos normales.
 */
export const handleUploadFlow = async (conn, m) => {
  const session = getUploadSession(m)
  if (!session) return false

  const body = String(m.body || '')
  if (!body.trim()) return false
  if (!looksLikeCode(body)) return false

  if (!isOwner(m.senderNumber || m.sender)) {
    closeUploadSession(m)
    await m.reply('🚫 Solo el propietario del bot puede subir comandos.')
    return true
  }

  await m.reply('⏳ Guardando comando y subiendo a GitHub...')
  const result = await savePluginCode(body, {
    name: session.name || '',
    category: session.category || '',
    message: session.message
  })
  closeUploadSession(m)

  if (!result.ok) {
    return m.reply(`❌ No pude guardar el comando.\n\n${result.detail}`)
  }

  return m.reply(
    [
      '✅ *COMANDO GUARDADO*',
      '',
      `📄 Archivo: \`${result.file}\``,
      '♻️ Ya está cargado en el bot (recarga en caliente).',
      result.pushed
        ? `☁️ Subido a GitHub (${result.sha || 'ok'}).`
        : `⚠️ Quedó guardado en el servidor, pero no se subió a GitHub.\n${result.detail}`,
      '',
      `Pruébalo con *${config.prefix[0]}${session.name || codeInfo(body).name || 'comando'}*.`
    ].join('\n')
  )
}
