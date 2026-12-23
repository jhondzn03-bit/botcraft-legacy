import { execFile } from 'child_process'
import config from '../../config.js'
import { sleep } from '../../lib/functions.js'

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

export default {
  name: 'update',
  alias: ['actualizar'],
  category: 'owner',
  desc: 'Actualiza el bot desde GitHub (git pull + dependencias) y lo reinicia',
  usage: 'update',
  owner: true,
  cooldown: 15,
  async run(m, { db }) {
    await m.reply(`🔄 *Buscando actualizaciones...*\n\n— ${config.botName}`)

    const inside = await git(['rev-parse', '--is-inside-work-tree'])
    if (!inside.ok || inside.stdout !== 'true') {
      return m.reply('⚠️ Esta carpeta no es un repositorio Git. No puedo actualizar con git.')
    }

    const branch = (await git(['rev-parse', '--abbrev-ref', 'HEAD'])).stdout || 'main'
    const oldHead = (await git(['rev-parse', 'HEAD'])).stdout

    const fetch = await git(['fetch', 'origin', 'main'], 90000)
    if (!fetch.ok) {
      return m.reply(`❌ No pude consultar GitHub:\n\n${short(fetch.stderr || fetch.message)}`)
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

    let npmLine = '📦 Dependencias: sin cambios.'
    if (pkgChanged) {
      await m.reply('📦 *Instalando dependencias nuevas...*')
      const install = await run('npm', ['install', '--omit=dev', '--no-audit', '--no-fund'], 240000)
      npmLine = install.ok
        ? '📦 Dependencias: instaladas ✅'
        : `📦 Dependencias: error ⚠️ (${short(install.stderr || install.message, 120)})`
    }

    const log = await git(['log', '--oneline', '-5', `${oldHead}..${newHead}`])
    const commits = log.ok && log.stdout ? log.stdout.split('\n').slice(0, 5) : []

    await m.reply(
      [
        '✅ *Actualización aplicada*',
        '',
        `🔖 Antes : \`${oldHead.slice(0, 7)}\``,
        `🔖 Ahora : \`${newHead.slice(0, 7)}\``,
        `🌿 Rama  : ${branch}`,
        npmLine,
        files.length ? `📝 Archivos: ${files.length}` : '',
        commits.length ? ['', '📜 *Cambios recientes*', ...commits.map((line) => `• ${line}`)].join('\n') : '',
        '',
        '♻️ Reiniciando el bot...',
        '',
        `— ${config.botName}`
      ]
        .filter((line) => line !== '')
        .join('\n')
    )

    await db.flush()
    await sleep(1500)
    process.exit(0)
  }
}
