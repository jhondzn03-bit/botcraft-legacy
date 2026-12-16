import { bar, canGrade, getAcademy, listStudents, progressOf, studentName } from '../../lib/academy.js'
import { LESSONS } from '../../lib/clases.js'
import { resolveTargetJid } from '../../lib/functions.js'

const ficha = (jid, fallback = '') => {
  const progress = progressOf(jid)
  const academy = getAcademy(jid)
  const name = studentName(jid, fallback)

  const lines = [
    `🎓 *FICHA DEL ALUMNO*`,
    '',
    `👤 *${name}*`,
    `📈 ${progress.done.length}/${progress.total} · ${progress.percent}% ${bar(progress.done.length, progress.total)}`,
    `✅ Cumplidas: ${progress.done.length ? progress.done.join(', ') : 'ninguna'}`,
    `👀 Vistas sin anotar: ${progress.seen.length ? progress.seen.join(', ') : 'ninguna'}`,
    `⬜ Pendientes: ${progress.pending.length}/${progress.total}`
  ]

  if (academy?.note) lines.push('', `📝 Nota: ${academy.note}`)
  lines.push('', '▸ Abrir una clase: *#clase <número>*')
  return lines.join('\n')
}

export default {
  name: 'alumnos',
  alias: ['estudiantes', 'alumnado'],
  category: 'main',
  desc: 'Lista los alumnos de la academia, su avance y cumplimiento',
  usage: 'alumnos | alumnos @usuario',
  cooldown: 4,
  async run(m, { args, isOwner, isAdmin }) {
    if (!canGrade({ isOwner, isAdmin })) {
      return m.reply('🔐 Solo el propietario o un administrador del grupo pueden ver el panel de alumnos.')
    }

    const target = resolveTargetJid(m, args.filter((item) => !String(item).startsWith('@'))[0] || '')
    if (target) return m.reply(ficha(target))

    const students = listStudents()
    if (!students.length) {
      return m.reply(
        [
          '🎓 *ACADEMIA · ALUMNOS*',
          '',
          'Todavía no hay alumnos registrados.',
          '',
          'Un alumno queda registrado al abrir una clase:',
          '▸ *#clase 1*',
          '',
          'Y el profesor anota su cumplimiento con:',
          '▸ *#anotar @alumno 1 cumple*'
        ].join('\n')
      )
    }

    const top = students.slice(0, 20)
    return m.reply(
      [
        '🎓 *ACADEMIA · ALUMNOS*',
        '',
        `👥 *${students.length}* alumnos registrados · ${LESSONS.length} clases`,
        '',
        ...top.map((student, index) => {
          const medal = student.done === 0 ? '▫️' : student.done === LESSONS.length ? '🏆' : '🎓'
          const note = student.note ? `\n   📝 _${student.note}_` : ''
          return [
            `${medal} *${student.name}*`,
            `   ${student.done}/${student.total} · ${student.percent}% ${bar(student.done, student.total)}`,
            `   ✅ ${student.done} · 👀 ${student.seen}${student.lastLesson ? ` · última: clase ${student.lastLesson}` : ''}${note}`
          ].join('\n')
        }),
        students.length > top.length ? `\n_…y ${students.length - top.length} alumnos más_` : '',
        '',
        '▸ *#alumnos @usuario* → ficha completa',
        '▸ *#anotar @usuario 4 cumple* → registrar cumplimiento'
      ]
        .filter(Boolean)
        .join('\n')
    )
  }
}
