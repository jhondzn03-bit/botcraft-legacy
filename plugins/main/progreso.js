import { bar, progressOf, studentName } from '../../lib/academy.js'
import { LESSONS } from '../../lib/clases.js'

export default {
  name: 'progreso',
  alias: ['miacademia', 'avance', 'miacademía'],
  category: 'main',
  desc: 'Muestra tu avance en las clases de la academia',
  usage: 'progreso',
  cooldown: 4,
  async run(m) {
    const progress = progressOf(m.sender)
    if (!progress.academy && !progress.done.length) {
      return m.reply(
        [
          '🎓 *MI PROGRESO · ACADEMIA*',
          '',
          'Todavía no has abierto ninguna clase.',
          '',
          'Empieza por la primera: *#clase 1*',
          'Es el curso para crear tu bot desde cero.'
        ].join('\n')
      )
    }

    const name = studentName(m.sender, m.pushName)
    const rows = LESSONS.map((lesson) => {
      const record = progress.academy?.lessons?.[String(lesson.number)]
      const icon = record?.doneAt ? '✅' : record?.seenAt ? '👀' : '⬜'
      return `${icon} ${String(lesson.number).padStart(2, '0')} · ${lesson.title}`
    })

    return m.reply(
      [
        '🎓 *MI PROGRESO · ACADEMIA*',
        '',
        `👤 *${name}*`,
        `📈 ${progress.done.length}/${progress.total} · ${progress.percent}% ${bar(progress.done.length, progress.total)}`,
        '',
        '```',
        ...rows,
        '```',
        '',
        '✅ cumplida · 👀 vista · ⬜ pendiente',
        '',
        '▸ *#clase 3* → abrir una clase',
        '▸ El profesor anota tu cumplimiento con *#anotar*'
      ].join('\n')
    )
  }
}
