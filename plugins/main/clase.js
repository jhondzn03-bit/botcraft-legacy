import fs from 'node:fs'
import path from 'node:path'
import config from '../../config.js'
import { markSeen } from '../../lib/academy.js'
import {
  buildLessonList,
  buildLessonMessages,
  getLesson,
  getTodayLesson,
  totalLessons
} from '../../lib/clases.js'

const videoPath = (number) =>
  path.join(config.clasesVideoDir, `clase-${String(number).padStart(2, '0')}.mp4`)

const sendLessonVideo = async ({ m, conn, lesson, index, total }) => {
  const file = videoPath(index + 1)
  if (!fs.existsSync(file)) {
    return m.reply(
      `❌ El video de la clase ${index + 1} todavía no está generado.\nEl texto lo tienes con *#clase ${index + 1}*.`
    )
  }

  return conn.sendMessage(
    m.chat,
    {
      video: fs.readFileSync(file),
      mimetype: 'video/mp4',
      fileName: `botcraft-clase-${String(index + 1).padStart(2, '0')}.mp4`,
      caption: [
        `🎬 *Clase ${index + 1}/${total}* · ${lesson.title}`,
        `_${lesson.tag} · ${lesson.level} · ${lesson.duration}_`,
        '',
        `📖 El texto completo: *#clase ${index + 1}*`
      ].join('\n')
    },
    { quoted: m.raw }
  )
}

export default {
  name: 'clase',
  alias: ['clases', 'academia', 'lesson'],
  category: 'main',
  desc: 'Curso para crear tu bot desde cero (Termux, código y VPS)',
  usage: 'clase [número|lista] [video]',
  cooldown: 5,
  async run(m, { args, conn }) {
    const options = args.map((item) => String(item).toLowerCase())
    const wantsVideo = options.includes('video') || options.includes('tutorial')
    const option = options.find((item) => item !== 'video' && item !== 'tutorial')

    if (['lista', 'list', 'todas'].includes(option)) {
      return m.reply(buildLessonList())
    }

    let chosen = getTodayLesson()
    if (option) {
      const found = getLesson(option)
      if (!found) {
        return m.reply(
          `❌ No existe la clase *${option}*. Hay ${totalLessons} clases.\nEscribe *#clase lista* para verlas.`
        )
      }
      chosen = found
    }

    markSeen(m.sender, chosen.number, m.pushName)

    if (wantsVideo) {
      return sendLessonVideo({ m, conn, lesson: chosen.lesson, index: chosen.index, total: chosen.total })
    }

    const parts = buildLessonMessages({ index: chosen })
    for (const part of parts) {
      await m.reply(part)
    }

    if (!option) {
      const next = ((chosen.number % chosen.total) + 1)
      return m.reply(
        `▸ Mañana toca la clase ${next} · *#clase lista* para ver el temario\n▸ Tu avance: *#progreso* · video: *#clase video*`
      )
    }
  }
}
