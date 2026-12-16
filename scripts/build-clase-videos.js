/**
 * Genera un video tutorial (vertical 1080×1920) por cada clase de BOTCRAFT Academy.
 *
 * Uso: node scripts/build-clase-videos.js [numero]
 *
 * Requiere ffmpeg (el del sistema o el de ffmpeg-static) y descarga las fuentes
 * DejaVu en la primera ejecución (se guardan en tmp/fonts).
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import sharp from 'sharp'
import { LESSONS } from '../lib/clases.js'

const run = promisify(execFile)
const ROOT = process.cwd()
const FONT_DIR = path.join(ROOT, 'tmp', 'fonts')
const OUT_DIR = path.join(ROOT, 'media', 'clases')
const FRAMES_DIR = path.join(ROOT, 'tmp', 'clase-frames')

const WIDTH = 1080
const HEIGHT = 1920
const SLIDE_SECONDS = 4.5
const BG = '#0b1220'
const ACCENT = '#4ade80'
const TEXT = '#f8fafc'
const MUTED = '#94a3b8'

const FONT_URL = 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf'
const FONTS = ['DejaVuSans.ttf', 'DejaVuSans-Bold.ttf']

const ensureFonts = async () => {
  fs.mkdirSync(FONT_DIR, { recursive: true })
  for (const font of FONTS) {
    const file = path.join(FONT_DIR, font)
    if (fs.existsSync(file) && fs.statSync(file).size > 10000) continue
    const response = await fetch(`${FONT_URL}/${font}`)
    if (!response.ok) throw new Error(`No pude descargar la fuente ${font}: ${response.status}`)
    fs.writeFileSync(file, Buffer.from(await response.arrayBuffer()))
  }

  const conf = path.join(FONT_DIR, 'fonts.conf')
  fs.writeFileSync(
    conf,
    `<?xml version="1.0"?>\n<!DOCTYPE fontconfig SYSTEM "fonts.dtd">\n<fontconfig>\n  <dir>${FONT_DIR}</dir>\n  <cachedir>${path.join(FONT_DIR, 'cache')}</cachedir>\n</fontconfig>\n`
  )
  process.env.FONTCONFIG_FILE = conf
}

const escapeXml = (text = '') =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const wrap = (text, max = 34) => {
  const words = String(text).replace(/\s+/g, ' ').trim().split(' ')
  const lines = []
  let line = ''
  for (const word of words) {
    if ((line + ' ' + word).trim().length > max) {
      if (line) lines.push(line.trim())
      line = word
    } else {
      line = `${line} ${word}`
    }
  }
  if (line.trim()) lines.push(line.trim())
  return lines
}

const textEls = (lines, { x = 90, y = 0, size = 40, fill = TEXT, bold = false, lh = 1.35, opacity = 1 } = {}) =>
  lines
    .map(
      (line, i) =>
        `<text x="${x}" y="${y + i * Math.round(size * lh)}" font-family="DejaVu Sans" font-weight="${bold ? 'bold' : 'normal'}" font-size="${size}" fill="${fill}" opacity="${opacity}">${escapeXml(line)}</text>`
    )
    .join('')

const frame = (body) => Buffer.from(
  `<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0b1220"/>
        <stop offset="100%" stop-color="#111c2e"/>
      </linearGradient>
    </defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>
    <rect x="60" y="60" width="${WIDTH - 120}" height="${HEIGHT - 120}" rx="36" fill="none" stroke="#1f2c44" stroke-width="3"/>
    ${body}
    <text x="90" y="${HEIGHT - 70}" font-family="DejaVu Sans" font-size="26" fill="${MUTED}">BOTCRAFT ACADEMY</text>
  </svg>`
)

const slideIntro = (lesson, total) =>
  frame(
    [
      textEls([`CLASE ${String(lesson.number).padStart(2, '0')} / ${total}`], {
        y: 300,
        size: 40,
        fill: ACCENT,
        bold: true
      }),
      textEls(wrap(lesson.title, 22), { y: 430, size: 76, bold: true, lh: 1.2 }),
      textEls([lesson.tag, `${lesson.level} · ${lesson.duration}`], {
        y: 430 + wrap(lesson.title, 22).length * 92 + 40,
        size: 34,
        fill: MUTED
      }),
      textEls(['Video guía de la clase'], { y: HEIGHT - 300, size: 32, fill: MUTED })
    ].join('')
  )

const slideSection = (title, lines, { color = ACCENT } = {}) =>
  frame(
    [
      textEls([title], { y: 300, size: 56, fill: color, bold: true }),
      textEls(wrap(lines, 40).slice(0, 18), { y: 420, size: 38, lh: 1.5 })
    ].join('')
  )

const slideStep = (step, index) =>
  frame(
    [
      textEls([`PASO ${index + 1}`], { y: 300, size: 34, fill: ACCENT, bold: true }),
      textEls(wrap(step.title, 24), { y: 390, size: 58, bold: true, lh: 1.25 }),
      textEls(
        wrap(step.body.filter(Boolean).join(' '), 42).slice(0, 14),
        { y: 390 + wrap(step.title, 24).length * 76 + 60, size: 36, fill: TEXT, lh: 1.55 }
      )
    ].join('')
  )

const slideErrors = (errors) =>
  frame(
    [
      textEls(['ERRORES COMUNES'], { y: 300, size: 52, fill: '#fbbf24', bold: true }),
      textEls(
        errors.flatMap(({ problem, fix }) => [...wrap(`▸ ${problem}`, 40), ...wrap(`   ${fix}`, 44)]).slice(0, 16),
        { y: 400, size: 34, lh: 1.5 }
      )
    ].join('')
  )

const slideOutro = (lesson) =>
  frame(
    [
      textEls(['TAREA DE HOY'], { y: 300, size: 52, fill: ACCENT, bold: true }),
      textEls(wrap(lesson.task, 40).slice(0, 8), { y: 400, size: 38, lh: 1.5 }),
      textEls(['BOTCRAFT LEGACY'], { y: 1180, size: 62, bold: true }),
      textEls(['Deja tu estrella en el repositorio'], { y: 1270, size: 34, fill: MUTED }),
      textEls(['#menu  ·  #clase  ·  #vv'], { y: 1360, size: 34, fill: ACCENT })
    ].join('')
  )

const slidesFor = (lesson, total) => {
  const slides = [slideIntro(lesson, total), slideSection('OBJETIVO', lesson.goal)]
  if (lesson.requirements?.length) {
    slides.push(slideSection('NECESITAS', lesson.requirements.join('\n'), { color: '#93c5fd' }))
  }
  lesson.steps.forEach((step, i) => slides.push(slideStep(step, i)))
  if (lesson.errors?.length) slides.push(slideErrors(lesson.errors))
  if (lesson.verify?.length) {
    slides.push(slideSection('COMPRUEBA', lesson.verify.join('\n'), { color: '#f472b6' }))
  }
  slides.push(slideOutro(lesson))
  return slides
}

const ffmpegBin = () => {
  const local = path.join(ROOT, 'node_modules', 'ffmpeg-static', 'ffmpeg')
  return fs.existsSync(local) ? local : 'ffmpeg'
}

/**
 * Pista de audio simple: un tono suave al empezar cada diapositiva y un
 * fondo muy bajo, para que el video no se vea mudo.
 */
const audioExpression = (slides) => {
  const blips = []
  for (let i = 0; i < slides; i += 1) {
    const start = (i * SLIDE_SECONDS).toFixed(2)
    blips.push(
      `if(between(t,${start},${start}+0.45),sin(2*PI*660*(t-${start}))*exp(-8*(t-${start})),0)`
    )
  }
  const pad = '0.010*sin(2*PI*196*t)+0.008*sin(2*PI*294*t)'
  return `${blips.join('+')}*0.22+${pad}`
}

const buildVideo = async (lesson, total) => {
  const framesDir = path.join(FRAMES_DIR, `clase-${lesson.number}`)
  fs.mkdirSync(framesDir, { recursive: true })

  const slides = slidesFor(lesson, total)
  const listFile = path.join(framesDir, 'lista.txt')
  const listLines = []

  for (let i = 0; i < slides.length; i += 1) {
    const name = `slide-${String(i + 1).padStart(2, '0')}.png`
    const file = path.join(framesDir, name)
    await sharp(slides[i]).png().toFile(file)
    listLines.push(`file '${file}'`, `duration ${SLIDE_SECONDS}`)
  }
  listLines.push(`file '${path.join(framesDir, 'slide-01.png')}'`)
  fs.writeFileSync(listFile, listLines.join('\n'))

  const out = path.join(OUT_DIR, `clase-${String(lesson.number).padStart(2, '0')}.mp4`)
  const audio = audioExpression(slides.length)
  const seconds = (slides.length * SLIDE_SECONDS + 0.5).toFixed(2)
  await run(ffmpegBin(), [
    '-y',
    '-f', 'concat',
    '-safe', '0',
    '-i', listFile,
    '-f', 'lavfi',
    '-i', `aevalsrc='${audio}':s=44100:d=${seconds}:c=stereo`,
    '-vf', 'scale=1080:1920:flags=lanczos,fps=25,format=yuv420p',
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', '27',
    '-c:a', 'aac',
    '-b:a', '64k',
    '-shortest',
    '-movflags', '+faststart',
    out
  ])

  fs.rmSync(framesDir, { recursive: true, force: true })
  return { out, slides: slides.length }
}

const main = async () => {
  const only = Number(process.argv[2])
  await ensureFonts()
  fs.mkdirSync(OUT_DIR, { recursive: true })

  const target = Number.isFinite(only) && only > 0 ? LESSONS.filter((l) => l.number === only) : LESSONS
  if (!target.length) throw new Error(`No existe la clase ${only}`)

  for (const lesson of target) {
    const { out, slides } = await buildVideo(lesson, LESSONS.length)
    const size = fs.statSync(out).size
    console.log(`✔ clase ${String(lesson.number).padStart(2, '0')} · ${slides} diapositivas · ${(size / 1024).toFixed(0)} KB · ${path.relative(ROOT, out)}`)
  }

  fs.rmSync(FRAMES_DIR, { recursive: true, force: true })
}

main().catch((error) => {
  console.error('✖', error.message)
  process.exit(1)
})
