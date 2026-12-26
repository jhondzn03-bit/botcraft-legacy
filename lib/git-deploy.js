import { execFile } from 'child_process'

// Sube archivos al repositorio de GitHub del bot (commit + push a main).
// Usa el mismo token que .update: GITHUB_TOKEN, GH_TOKEN, GIT_TOKEN o PASSWORD.

const run = (command, args, options = {}) =>
  new Promise((resolve) => {
    execFile(
      command,
      args,
      {
        cwd: process.cwd(),
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
        maxBuffer: 10 * 1024 * 1024,
        timeout: 120000,
        ...options
      },
      (error, stdout, stderr) => {
        resolve({
          ok: !error,
          stdout: String(stdout || ''),
          stderr: String(stderr || ''),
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

const authArgs = () => {
  const token = tokenOf()
  if (!token) return []
  const user = process.env.USERNAME || 'x-access-token'
  return ['-c', `credential.helper=!f() { echo username=${user}; echo password=${token}; }; f`]
}

const git = (args) => run('git', [...authArgs(), ...args])

const short = (text, max = 220) => {
  const clean = String(text || '').trim()
  return clean.length > max ? `${clean.slice(0, max)}…` : clean
}

/**
 * Hace commit de los archivos indicados y los sube a origin/main.
 * Devuelve { ok, committed, pushed, detail }.
 */
export const pushFiles = async (files, message = 'feat: archivo subido desde WhatsApp') => {
  const list = (files || []).filter(Boolean)
  if (!list.length) return { ok: false, detail: 'No hay archivos para subir.' }

  const check = await git(['rev-parse', '--is-inside-work-tree'])
  if (!check.ok || check.stdout.trim() !== 'true') {
    return { ok: false, detail: 'Esta carpeta no es un repositorio Git.' }
  }

  const add = await git(['add', '--', ...list])
  if (!add.ok) {
    return { ok: false, detail: `git add falló: ${short(add.stderr || add.message)}`, files: list }
  }

  const commit = await git([
    '-c',
    'user.name=CUERVO GÉMINIS BOT',
    '-c',
    'user.email=bot@cuervo.local',
    'commit',
    '-m',
    message,
    '--',
    ...list
  ])
  const nothing = /nothing to commit|no changes added/i.test(`${commit.stdout}\n${commit.stderr}`)
  if (!commit.ok && !nothing) {
    return { ok: false, detail: `git commit falló: ${short(commit.stderr || commit.message)}`, files: list }
  }

  const sha = (await git(['rev-parse', '--short', 'HEAD'])).stdout.trim()
  const branch = (await git(['rev-parse', '--abbrev-ref', 'HEAD'])).stdout.trim() || 'main'
  const push = await git(['push', 'origin', `HEAD:${branch}`])
  if (!push.ok) {
    return {
      ok: false,
      committed: !nothing,
      pushed: false,
      sha,
      detail: `git push falló: ${short(push.stderr || push.message)}`,
      files: list
    }
  }

  return { ok: true, committed: !nothing, pushed: true, sha, branch, files: list }
}
