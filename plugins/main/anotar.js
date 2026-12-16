import {
  bar,
  canGrade,
  progressOf,
  setCompliance,
  setNote,
  studentName
} from '../../lib/academy.js'
import { LESSONS } from '../../lib/clases.js'
import { displayName, resolveTargetJid } from '../../lib/functions.js'

const SI = ['cumple', 'cumplio', 'cumplió', 'si', 'sí', 'ok', 'hecho', 'bien', '✅', '1']
const NO = ['no', 'falta', 'pendiente', 'mal', '❌', '0']

export default {
  name: 'anotar',
  alias: ['anota', 'calificar', 'evaluar'],
  category: 'main',
  desc: 'Anota el cumplimiento de una clase y deja notas al alumno',
  usage: 'anotar @usuario <clase> <cumple|no> [nota] | anotar @usuario nota <texto>',
  cooldown: 3,
  async run(m, { args, isOwner, isAdmin, metadata }) {
    if (!canGrade({ isOwner, isAdmin })) {
      return m.reply('🔐 Solo el propietario o un administrador del grupo pueden anotar cumplimiento.')
    }

    const isPhone = (token = '') => /^\+?\d{8,15}$/.test(String(token))
    const cleaned = args.filter((token) => !String(token).startsWith('@'))
    const target = resolveTargetJid(m, cleaned[0] || '')
    const rest = target && isPhone(cleaned[0]) ? cleaned.slice(1) : cleaned

    if (!target) {
      return m.reply(
        [
          '📝 *ANOTAR CUMPLIMIENTO*',
          '',
          '▸ *#anotar @alumno 4 cumple*',
          '▸ *#anotar @alumno 4 no*',
          '▸ *#anotar @alumno 4 cumple hizo la tarea completa*',
          '▸ *#anotar @alumno nota participa mucho*'
        ].join('\n')
      )
    }

    const name = studentName(target, displayName(target, metadata))

    if (rest[0]?.toLowerCase() === 'nota') {
      const note = rest.slice(1).join(' ').trim()
      if (!note) return m.reply('📝 Escribe la nota después del comando.\nEjemplo: *#anotar @alumno nota participa mucho*')
      setNote(target, note)
      return m.reply(`📝 Nota guardada para *${name}*:\n_${note}_`)
    }

    const lessonNumber = Number(rest[0])
    const lesson = LESSONS[lessonNumber - 1]
    if (!lesson) {
      return m.reply(
        `❌ La clase *${rest[0] || '?'}* no existe. Hay ${LESSONS.length} clases (1-${LESSONS.length}).\nEscribe *#clase lista* para ver el temario.`
      )
    }

    const state = String(rest[1] || '').toLowerCase()
    if (![...SI, ...NO].includes(state)) {
      return m.reply(
        [
          `📝 Anotar la clase *${lesson.number} - ${lesson.title}* a *${name}*:`,
          '',
          '▸ *#anotar @alumno ' + lesson.number + ' cumple*',
          '▸ *#anotar @alumno ' + lesson.number + ' no*'
        ].join('\n')
      )
    }

    const done = SI.includes(state)
    const note = rest.slice(2).join(' ').trim()
    setCompliance(target, lesson.number, { done, by: m.sender, note })

    const progress = progressOf(target)
    return m.reply(
      [
        '📝 *CUMPLIMIENTO ANOTADO*',
        '',
        `👤 Alumno: *${name}*`,
        `📚 Clase ${lesson.number}: ${done ? '✅ cumple' : '❌ no cumple'}`,
        note ? `🗒️ Nota: _${note}_` : '',
        `📈 Avance: ${progress.done.length}/${progress.total} · ${progress.percent}% ${bar(progress.done.length, progress.total)}`,
        '',
        done ? '▸ Sigue así: *#progreso*' : '▸ Puede repasar con *#clase ' + lesson.number + '*'
      ]
        .filter(Boolean)
        .join('\n')
    )
  }
}
