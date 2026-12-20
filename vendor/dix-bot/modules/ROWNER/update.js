import { execFile } from 'child_process'
import fs from 'fs'

// Actualiza el bot desde GitHub aunque el servidor tenga cambios locales
// (package-lock.json, test/smoke.js, etc.). Hace fetch y deja el código
// igual que origin/main; los datos (session, data, tmp) no se tocan.

const run = (command, args, options = {}) =>
  new Promise((resolve) => {
    execFile(
      command,
      args,
      {
        cwd: process.cwd(),
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
        maxBuffer: 10 * 1024 * 1024,
        timeout: 180000,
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

const gitArgs = () => {
  const token = tokenOf()
  if (!token) return []
  const user = process.env.USERNAME || 'x-access-token'
  return ['-c', `credential.helper=!f() { echo username=${user}; echo password=${token}; }; f`]
}

const git = (args) => run('git', [...gitArgs(), ...args])

const short = (text, max = 350) => {
  const clean = String(text || '').trim()
  return clean.length > max ? `${clean.slice(0, max)}…` : clean
}

export const updateCommand = {
  commands: {
    update: {
      name: 'update',
      alias: ['actualizar', 'up', 'u0'],
      category: 'owner',
      rowner: true,
      run: async (m, { conn, args }) => {
        const reply = (text) => conn.sendMessage(m.chat, { text }, { quoted: m }).catch(() => {})
        const say = async (text) => {
          if (typeof m.reply === 'function') return m.reply(text).catch(() => {})
          return reply(text)
        }

        try {
          if (!fs.existsSync('.git')) {
            return say('❌ No encontré el repositorio (.git) en esta carpeta.\n💡 El servidor debe tener el bot clonado de GitHub.')
          }

          const branch = (args && args[0]) || 'main'

          const fetchResult = await git(['fetch', 'origin', branch])
          if (!fetchResult.ok) {
            return say(
              [
                '❌ No pude descargar los cambios de GitHub.',
                '',
                `Motivo: ${short(fetchResult.stderr || fetchResult.message, 250)}`,
                '',
                '💡 Si dice "Authentication failed", guarda el token en el panel o revisa el acceso al repo.'
              ].join('\n')
            )
          }

          const headBefore = (await git(['rev-parse', 'HEAD'])).stdout.trim()
          const target = (await git(['rev-parse', `origin/${branch}`])).stdout.trim()
          if (!target) {
            return say(`❌ No encontré la rama *${branch}* en GitHub.`)
          }

          const reset = await git(['reset', '--hard', `origin/${branch}`])
          if (!reset.ok) {
            return say(
              [
                '❌ No pude aplicar la actualización.',
                '',
                `Motivo: ${short(reset.stderr || reset.message, 250)}`
              ].join('\n')
            )
          }

          if (headBefore === target) {
            return say([
              `• El repositorio ya está actualizado (${target.slice(0, 7)}).`,
              '🧹 Limpié los cambios locales que estorbaban (package-lock.json, etc.).'
            ].join('\n'))
          }

          let author = 'Desconocido'
          const authorOut = await git(['log', '-1', '--format=%an', target])
          if (authorOut.stdout.trim()) author = authorOut.stdout.trim()

          let filesList = ''
          let additions = 0
          let deletions = 0
          const numstat = await git(['diff', '--numstat', `${headBefore}..${target}`])
          const lines = numstat.stdout.trim().split('\n').filter(Boolean)
          filesList = lines
            .map((line) => {
              const [added, deleted, filePath] = line.split(/\s+/)
              const add = parseInt(added, 10) || 0
              const del = parseInt(deleted, 10) || 0
              additions += add
              deletions += del
              return `• ${filePath}\n  +${add} | -${del}`
            })
            .slice(0, 25)
            .join('\n')
          if (lines.length > 25) filesList += `\n• …y ${lines.length - 25} archivos más`

          // Si cambiaron dependencias, instálalas.
          const depsChanged = lines.some((line) => /package(-lock)?\.json$/.test(line))
          let npmNote = ''
          if (depsChanged) {
            await say('📦 Instalando dependencias nuevas...')
            const npmResult = await run(process.env.NPM_BIN || 'npm', [
              'install',
              '--no-audit',
              '--no-fund'
            ])
            npmNote = npmResult.ok
              ? '\n• Dependencias instaladas.'
              : `\n⚠️ npm install falló: ${short(npmResult.stderr || npmResult.message, 150)}`
          }

          await say(
            [
              '✅ *ACTUALIZACIÓN LISTA*',
              '',
              `*Autor:* ${author}`,
              `*Commit:* ${target.slice(0, 7)}`,
              '',
              '*ARCHIVOS MODIFICADOS:*',
              filesList || '• Sin detalles de archivos',
              '',
              `*CAMBIOS:* +${additions} / -${deletions}`,
              npmNote.trim(),
              '',
              '♻️ Reiniciando el bot para aplicar los cambios...'
            ]
              .filter((line) => line !== '')
              .join('\n')
          )

          try {
            await globalThis.__botcraft?.db?.flush?.()
          } catch {}
          setTimeout(() => process.exit(0), 1500)
          return
        } catch (error) {
          return say(`❌ Error al actualizar.\n\n${short(error?.message || error, 300)}`)
        }
      }
    }
  }
}
