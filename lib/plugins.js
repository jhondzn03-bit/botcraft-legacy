import fs from 'fs-extra'
import path from 'path'
import { pathToFileURL } from 'url'
import { log } from './print.js'

export const CATEGORIES = [
  { id: 'main', name: 'Principal', emoji: '🐦‍⬛', desc: 'Información y comandos básicos de Cuervo Géminis' },
  { id: 'subbots', name: 'Subbots', emoji: '🐈‍⬛', desc: 'Vincula y gestiona subbots con código rápido' },
  { id: 'owner', name: 'Propietario', emoji: '🕶️', desc: 'Control total del bot de Cuervo Géminis' },
  { id: 'admin', name: 'Administración', emoji: '♟️', desc: 'Seguridad y configuración del grupo' },
  { id: 'group', name: 'Grupos', emoji: '♠️', desc: 'Herramientas para grupos de Cuervo Géminis' },
  { id: 'descargas', name: 'Descargas', emoji: '⬛', desc: 'Contenido de redes sociales' },
  { id: 'herramientas', name: 'Herramientas', emoji: '🖤', desc: 'Utilidades y conversores' },
  { id: 'juegos', name: 'Juegos', emoji: '🎱', desc: 'Juegos y retos de Cuervo Géminis' },
  { id: 'economia', name: 'Economía', emoji: '🌑', desc: 'Monedas, banco y recompensas' },
  { id: 'extras', name: 'Extras', emoji: '♊', desc: 'Comandos externos y enlaces útiles de Cuervo Géminis' },
  { id: 'fun', name: 'Diversión', emoji: '🦇', desc: 'Entretenimiento en Cuervo Géminis' },
  { id: 'stickers', name: 'Stickers', emoji: '🕷️', desc: 'Crea y convierte stickers' },
  { id: 'anime', name: 'Anime', emoji: '🌘', desc: 'Acciones de anime con GIF animado' },
  { id: 'sistema', name: 'Sistema', emoji: '⛓️', desc: 'Sistema de plugins' }
]

export const categoryIds = CATEGORIES.map((category) => category.id)

export const commands = new Map()
export const plugins = new Map()
export const loadErrors = []

const normalizeAlias = (alias) => {
  if (!alias) return []
  if (Array.isArray(alias)) return alias.map((item) => String(item).toLowerCase().trim()).filter(Boolean)
  return String(alias)
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
}

export const validatePlugin = (plugin, file) => {
  const problems = []
  if (!plugin || typeof plugin !== 'object') problems.push('no exporta un objeto por defecto')
  if (!plugin?.name) problems.push('falta "name"')
  if (typeof plugin?.run !== 'function') problems.push('falta la función "run"')
  if (plugin?.category && !categoryIds.includes(plugin.category)) {
    problems.push(`categoría desconocida "${plugin.category}"`)
  }
  if (problems.length) {
    throw new Error(`${path.basename(file)}: ${problems.join(', ')}`)
  }
  return {
    name: String(plugin.name).toLowerCase(),
    alias: normalizeAlias(plugin.alias).filter((alias) => alias !== String(plugin.name).toLowerCase()),
    category: plugin.category || 'main',
    desc: plugin.desc || 'Sin descripción',
    usage: plugin.usage || plugin.name,
    hidden: Boolean(plugin.hidden),
    owner: Boolean(plugin.owner),
    mod: Boolean(plugin.mod),
    premium: Boolean(plugin.premium),
    admin: Boolean(plugin.admin),
    botAdmin: Boolean(plugin.botAdmin),
    group: Boolean(plugin.group),
    private: Boolean(plugin.private),
    nsfw: Boolean(plugin.nsfw),
    cooldown: Number(plugin.cooldown || 0),
    override: Boolean(plugin.override),
    file,
    run: plugin.run
  }
}

const register = (plugin) => {
  plugins.set(plugin.name, plugin)
  commands.set(plugin.name, plugin)
  for (const alias of plugin.alias) {
    const existing = commands.get(alias)
    if (existing && existing.name !== plugin.name) {
      // Un plugin con override (SENKU) manda sobre el comando con ese nombre.
      if (plugin.override) {
        commands.set(alias, plugin)
        continue
      }
      // Si el alias ya lo tomó un plugin con override, se ignora sin error.
      if (existing.override) continue
      loadErrors.push(`Alias duplicado "${alias}" en ${plugin.name} y ${existing.name}`)
      log.warn(`Alias duplicado "${alias}" (${plugin.name} / ${existing.name})`)
      continue
    }
    commands.set(alias, plugin)
  }
}

const unregister = (plugin) => {
  if (!plugin) return
  plugins.delete(plugin.name)
  for (const [command, value] of commands.entries()) {
    if (value === plugin) commands.delete(command)
  }
}

const importPlugin = async (file) => {
  const url = `${pathToFileURL(file).href}?update=${Date.now()}`
  const module = await import(url)
  return module.default || module.plugin || module
}

const walk = async (dir) => {
  const result = []
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => [])
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) result.push(...(await walk(full)))
    else if (entry.isFile() && entry.name.endsWith('.js')) result.push(full)
  }
  return result
}

export const loadPlugins = async (dir) => {
  commands.clear()
  plugins.clear()
  loadErrors.length = 0
  const files = (await walk(dir)).sort()
  let loaded = 0
  for (const file of files) {
    try {
      const raw = await importPlugin(file)
      const plugin = validatePlugin(raw, file)
      if (plugins.has(plugin.name)) {
        loadErrors.push(`Comando duplicado "${plugin.name}" en ${path.basename(file)}`)
        log.warn(`Comando duplicado "${plugin.name}" ignorado (${path.basename(file)})`)
        continue
      }
      register(plugin)
      loaded += 1
    } catch (error) {
      loadErrors.push(`${path.basename(file)}: ${error.message}`)
      log.error(`No se pudo cargar ${path.basename(file)}: ${error.message}`)
    }
  }
  log.success(`${loaded} plugins cargados (${commands.size} comandos y alias)`)
  return { loaded, total: commands.size, errors: loadErrors }
}

export const reloadPlugin = async (file) => {
  try {
    const existing = [...plugins.values()].find((plugin) => plugin.file === file)
    if (existing) unregister(existing)
    if (!(await fs.pathExists(file))) {
      if (existing) log.warn(`Plugin eliminado: ${path.basename(file)}`)
      return false
    }
    const raw = await importPlugin(file)
    register(validatePlugin(raw, file))
    log.success(`Plugin recargado: ${path.basename(file)}`)
    return true
  } catch (error) {
    log.error(`Error al recargar ${path.basename(file)}: ${error.message}`)
    return false
  }
}

export const watchPlugins = (dir) => {
  if (!fs.existsSync(dir)) return null
  let timer = null
  const pending = new Set()
  const watcher = fs.watch(dir, { recursive: true }, (_event, filename) => {
    if (!filename || !String(filename).endsWith('.js')) return
    pending.add(path.join(dir, String(filename)))
    if (timer) clearTimeout(timer)
    timer = setTimeout(async () => {
      const files = [...pending]
      pending.clear()
      for (const file of files) await reloadPlugin(file)
    }, 700)
  })
  watcher.on('error', (error) => log.warn(`Watcher de plugins: ${error.message}`))
  return watcher
}

export const getPlugin = (command) => commands.get(String(command || '').toLowerCase()) || null

export const getPluginList = () => [...plugins.values()]

export const getVisiblePlugins = () => getPluginList().filter((plugin) => !plugin.hidden)

export const getByCategory = (categoryId) =>
  getPluginList().filter((plugin) => plugin.category === categoryId && !plugin.hidden)

export const getCategoriesWithCount = () =>
  CATEGORIES.map((category) => ({
    ...category,
    commands: getByCategory(category.id)
  }))
