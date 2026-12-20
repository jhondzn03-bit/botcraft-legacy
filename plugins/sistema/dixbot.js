import fs from 'fs-extra'
import path from 'path'
import { pathToFileURL } from 'url'
import { commands as registeredCommands } from '../../lib/plugins.js'

const SELF_FILE = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'dixbot.js')
const PLUGINS_ROOT = path.resolve(path.dirname(SELF_FILE), '..')
const MODULES_DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../vendor/dix-bot/modules')

const commandMap = new Map() // lowercase name/alias -> run function
const commandMeta = new Map() // lowercase name -> { name, alias, desc, category }
const moduleErrors = []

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

const collectContainers = (mod) => {
  const containers = []
  const candidates = []
  if (mod?.default) candidates.push(mod.default)
  for (const k of Object.keys(mod || {})) {
    if (k !== 'default') candidates.push(mod[k])
  }
  for (const c of candidates) {
    if (c && typeof c === 'object' && c.commands && typeof c.commands === 'object') {
      containers.push(c)
    }
  }
  return containers
}

// Load all dix-bot modules at plugin load time.
const files = await walk(MODULES_DIR)
for (const file of files.sort()) {
  try {
    const url = `${pathToFileURL(file).href}?update=${Date.now()}`
    const mod = await import(url)
    const containers = collectContainers(mod)
    for (const container of containers) {
      const commands = container.commands || {}
      for (const key of Object.keys(commands)) {
        const cmd = commands[key]
        if (!cmd || typeof cmd.run !== 'function') continue
        const name = String(cmd.name || key).toLowerCase().trim()
        if (!name) continue
        const runner = async (m, context) => cmd.run(m, context)
        commandMap.set(name, runner)
        commandMeta.set(name, { name, alias: cmd.alias, desc: cmd.desc, category: container.category })
        const aliases = Array.isArray(cmd.alias) ? cmd.alias : (cmd.alias ? String(cmd.alias).split(',') : [])
        for (const a of aliases) {
          const al = String(a).toLowerCase().trim()
          if (al && !commandMap.has(al)) commandMap.set(al, runner)
        }
      }
    }
  } catch (error) {
    moduleErrors.push(`${path.basename(file)}: ${error.message}`)
  }
}

// Detect aliases taken by BOTCRAFT plugins: those already loaded and those
// that load after this file (sistema, stickers, subbots...).
const reserved = new Set(registeredCommands.keys())
for (const file of (await walk(PLUGINS_ROOT)).sort()) {
  if (file <= SELF_FILE) continue
  try {
    const mod = await import(pathToFileURL(file).href)
    const plugin = mod.default || mod.plugin || mod
    if (plugin?.name) reserved.add(String(plugin.name).toLowerCase().trim())
    const aliases = Array.isArray(plugin?.alias) ? plugin.alias : String(plugin?.alias || '').split(',')
    for (const a of aliases) {
      const al = String(a).toLowerCase().trim()
      if (al) reserved.add(al)
    }
  } catch {
    /* si el plugin no se puede importar, loadPlugins reportará el error */
  }
}

// Drop aliases already taken by BOTCRAFT plugins to avoid load errors.
const allAliases = [...new Set([...commandMap.keys()])].filter(
  (a) => a !== 'dixbot' && !reserved.has(a)
)

export default {
  name: 'dixbot',
  alias: allAliases,
  category: 'herramientas',
  desc: 'Comandos portados del repositorio dix-bot (Kirito Bot MD)',
  usage: 'dixbot | <comando>',
  cooldown: 0,
  async run(m, context) {
    const cmdKey = String(context?.command || '').toLowerCase().trim()
    const runner = commandMap.get(cmdKey)
    if (runner) {
      try {
        await runner(m, context)
      } catch (error) {
        await m.reply(`❌ *Error en ${cmdKey}*\n\n${error?.message || 'Error desconocido'}`).catch(() => {})
      }
      return
    }
    // If invoked as dixbot without a mapped subcommand, list a sample.
    const list = [...commandMeta.keys()].sort().slice(0, 60).join(', ')
    await m.reply(`📦 *Comandos dix-bot disponibles (${commandMap.size})*\n\n${list}\n\n...y más. Usa el comando directamente, ej: *.clima San Salvador*.`)
  }
}
