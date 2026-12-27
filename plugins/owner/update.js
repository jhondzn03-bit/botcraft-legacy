import { execFile } from 'child_process'
import fs from 'fs-extra'
import path from 'path'
import config from '../../config.js'
import { sleep } from '../../lib/functions.js'

const REPO = 'jhondzn03-bit/botcraft-legacy'
const BRANCH = 'main'
const ZIP_URL = `https://codeload.github.com/${REPO}/zip/refs/heads/${BRANCH}`

const run = (command, args, timeout = 120000) =>
  new Promise((resolve) => {
    execFile(
      command,
      args,
      {
        cwd: process.cwd(),
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
        maxBuffer: 10 * 1024 * 1024,
        timeout
      },
      (error, stdout, stderr) => {
        resolve({
          ok: !error,
          stdout: String(stdout || '').trim(),
          stderr: String(stderr || '').trim(),
          message: error ? error.message : ''
        })
      }
    )
  })

const tokenOf = () =>
  process.env.GITHUB_TOKEN ||
  process.env.GH_TOKEN ||
  process.env.GIT_TOKEN ||
  process.env.PASSWORD ||
  ''

const git = (args, timeout) => {
  const token = tokenOf()
  const auth = token
    ? ['-c', `credential.helper=!f() { echo username=x-access-token; echo password=${token}; }; f`]
    : []
  return run('git', [...auth, ...args], timeout)
}

const short = (text, max = 260) => {
  const clean = String(text || '').trim()
  return clean.length > max ? `${clean.slice(0, max)}…` : clean
}

const SKIP_DIRS = new Set(['session', 'data', 'backups', 'logs', 'tmp', 'node_modules', '.git'])

const shouldSkip = (rel) => {
  const parts = rel.split(path.sep)
  if (parts.some((part) => SKIP_DIRS.has(part) || part.startsWith('session-'))) return true
  if (rel.endsWith('.zip')) return true
  if (parts[0] === 'database' && rel.endsWith('.json')) return true
  return false
}

const listFiles = async (dir, base = dir) => {
  const out = []
  const entries = await fs.readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await listFiles(full, base)))
    else out.push(path.relative(base, full))
  }
  return out
}

const extractZip = async (zipPath, dest) => {
  await fs.remove(dest)
  await fs.ensureDir(dest)
  const unzip = await run('unzip', ['-q', '-o', zipPath, '-d', dest], 120000)
  if (unzip.ok) return { ok: true }
  try {
    const mod = await import('adm-zip')
    const AdmZip = mod.default || mod
    new AdmZip(zipPath).extractAllTo(dest, true)
    return { ok: true }
  } catch (err) {
    return { ok: false, message: unzip.stderr || unzip.message || String(err) }
  }
}

const syncFromZip = async () => {
  const tmpDir = path.join(process.cwd(), 'tmp', 'update')
  const zipPath = path.join(tmpDir, 'main.zip')
  await fs.remove(tmpDir)
  await fs.ensureDir(tmpDir)

  const res = await fetch(ZIP_URL, { headers: { 'User-Agent': 'botcraft-legacy' } })
  if (!res.ok) return { ok: false, message: `GitHub respondió ${res.status}` }
  await fs.writeFile(zipPath, Buffer.from(await res.arrayBuffer()))

  const extract = await extractZip(zipPath, path.join(tmpDir, 'src'))
  if (!extract.ok) return { ok: false, message: `No pude descomprimir: ${short(extract.message, 120)}` }

  const entries = await fs.readdir(path.join(tmpDir, 'src'))
  const rootName = entries.find((name) => name.startsWith('botcraft-legacy-'))
  const root = rootName ? path.join(tmpDir, 'src', rootName) : path.join(tmpDir, 'src')
  if (!(await fs.pathExists(path.join(root, 'package.json')))) {
    return { ok: false, message: 'El ZIP descargado no contiene package.json' }
  }

  const cwd = process.cwd()
  const files = (await listFiles(root)).filter((rel) => !shouldSkip(rel))
  const changed = []
  for (const rel of files) {
    const src = path.join(root, rel)
    const dest = path.join(cwd, rel)
    const next = await fs.readFile(src)
    let prev = null
    if (await fs.pathExists(dest)) {
      try {
        prev = await fs.readFile(dest)
      } catch {
        prev = null
      }
    }
    if (prev && prev.equals(next)) continue
    await fs.ensureDir(path.dirname(dest))
    await fs.writeFile(dest, next)
    changed.push(rel)
  }
  await fs.remove(tmpDir)
  return { ok: true, files: changed }
}

export default {
  name: 'update',
  alias: ['actualizar', 'fix'],
  category: 'owner',
  desc: 'Actualiza el bot desde GitHub sin apagar el servidor',
  usage: 'update',
  owner: true,
  cooldown: 15,
  async run(m, { db }) {
    await m.reply(`🔄 *Buscando actualizaciones...*\n\n— ${config.botName}`)

    const inside = await git(['rev-parse', '--is-inside-work-tree'])
    if (inside.ok && inside.stdout === 'true') {
      const branch = (await git(['rev-parse', '--abbrev-ref', 'HEAD'])).stdout || 'main'
      const oldHead = (await git(['rev-parse', 'HEAD'])).stdout

      const fetch = await git(['fetch', 'origin', 'main'], 90000)
      if (!fetch.ok) {
        // Si el repositorio git local está dañado o sin red, caer a la
        // sincronización por ZIP desde GitHub.
        const sync = await syncFromZip()
        if (!sync.ok) {
          return m.reply(`❌ No pude consultar GitHub:\n\n${short(fetch.stderr || fetch.message)}`)
        }
        if (!sync.files.length) {
          return m.reply(`✅ *${config.botName}* ya está en la última versión.`)
        }
        const pkgChanged = sync.files.includes('package.json') || sync.files.includes('package-lock.json')
        await applyDeps(m, pkgChanged)
        return finish(m, db, {
          branch: BRANCH,
          before: '—',
          after: 'GitHub main',
          files: sync.files.length,
          pendingPlugins: sync.files,
          commits: []
        })
      }

      const remote = await git(['rev-parse', 'origin/main'])
      if (!remote.ok || !remote.stdout) {
        return m.reply(`❌ No pude leer la rama origin/main:\n\n${short(remote.stderr || remote.message)}`)
      }

      if (oldHead && remote.stdout === oldHead) {
        return m.reply(`✅ *${config.botName}* ya está en la última versión.\n\n🔖 Commit: \`${oldHead.slice(0, 7)}\``)
      }

      const pull = await git(['merge', '--ff-only', 'origin/main'], 90000)
      if (!pull.ok) {
        const reset = await git(['reset', '--hard', 'origin/main'], 60000)
        if (!reset.ok) {
          return m.reply(`❌ No pude aplicar la actualización:\n\n${short(pull.stderr || pull.message)}`)
        }
      }

      const newHead = (await git(['rev-parse', 'HEAD'])).stdout
      const changed = await git(['diff', '--name-only', oldHead, newHead])
      const files = changed.stdout ? changed.stdout.split('\n').filter(Boolean) : []
      const pkgChanged = files.some((file) => file === 'package.json' || file === 'package-lock.json')

      await applyDeps(m, pkgChanged)

      const log = await git(['log', '--oneline', '-5', `${oldHead}..${newHead}`])
      const commits = log.ok && log.stdout ? log.stdout.split('\n').slice(0, 5) : []

      return finish(m, db, {
        branch,
        before: `${oldHead.slice(0, 7)}`,
        after: `${newHead.slice(0, 7)}`,
        files: files.length,
        pendingPlugins: files,
        commits
      })
    }

    // Sin git (por ejemplo, hosting con archivos subidos por ZIP): descarga la rama main.
    const sync = await syncFromZip()
    if (!sync.ok) {
      return m.reply(`❌ No pude actualizar desde GitHub:\n\n${short(sync.message)}`)
    }
    if (!sync.files.length) {
      return m.reply(`✅ *${config.botName}* ya está en la última versión.`)
    }
    const pkgChanged = sync.files.includes('package.json') || sync.files.includes('package-lock.json')
    await applyDeps(m, pkgChanged)

    return finish(m, db, {
      branch: BRANCH,
      before: '—',
      after: 'GitHub main',
      files: sync.files.length,
      pendingPlugins: sync.files,
      commits: []
    })
  }
}

async function applyDeps(m, pkgChanged) {
  if (!pkgChanged) return '📦 Dependencias: sin cambios.'
  await m.reply('📦 *Instalando dependencias nuevas...*')
  const install = await run('npm', ['install', '--omit=dev', '--no-audit', '--no-fund'], 240000)
  return install.ok
    ? '📦 Dependencias: instaladas ✅'
    : `📦 Dependencias: error ⚠️ (${short(install.stderr || install.message, 120)})`
}

async function finish(m, db, info) {
  // Recarga directa de los plugins cambiados: no depende del watcher del
  // sistema (en algunos hostings no detecta archivos nuevos o cambios de git).
  const pending = (info.pendingPlugins || [])
    .map((file) => String(file).replace(/\\/g, '/'))
    .filter((file) => file.startsWith('plugins/') && file.endsWith('.js'))
  if (pending.length) {
    try {
      const { reloadPlugin } = await import('../../lib/plugins.js')
      for (const rel of pending) {
        await reloadPlugin(path.resolve(rel))
      }
    } catch {
      /* si falla la recarga directa, el watcher lo intentará de nuevo */
    }
  }
  await m.reply(
    [
      '✅ *Actualización aplicada*',
      '',
      `🔖 Antes : \`${info.before}\``,
      `🔖 Ahora : \`${info.after}\``,
      `🌿 Rama  : ${info.branch}`,
      `📝 Archivos: ${info.files}`,
      info.commits.length ? ['', '📜 *Cambios recientes*', ...info.commits.map((line) => `• ${line}`)].join('\n') : '',
      '',
      '✅ Los cambios ya se recargaron en caliente.',
      'ℹ️ Si se actualizó el núcleo (handler, main o librerías), usa el botón *Restart* del panel.',
      '',
      `— ${config.botName}`
    ]
      .filter((line) => line !== '')
      .join('\n')
  )

  await db.flush()
  // No se usa process.exit: en Pelican/Lunafy el servidor queda offline y no
  // vuelve solo. Los plugins cambiados se recargan con el watcher.
  await sleep(1200)
}
