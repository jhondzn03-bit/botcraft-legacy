/**
 * Imágenes de personajes de anime (comandos .akira, .asuna, .miku…).
 * Busca en Danbooru (público, sin clave) por etiqueta de personaje y,
 * si falla, cae a una imagen aleatoria de nekos.best.
 */
import config from '../config.js'
import { getBuffer } from './functions.js'

const UA = `BOTCRAFT-LEGACY/${config.version} (WhatsApp bot; https://github.com/jhondzn03-bit/botcraft-legacy)`
const DANBOORU = 'https://danbooru.donmai.us'

const SEARCHES = {
  cosplay: 'cosplay'
}

const jsonFetch = async (url) => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(12000),
    headers: { 'user-agent': UA, accept: 'application/json' }
  })
  if (!response.ok) return null
  return response.json()
}

const imagePosts = async (tags) => {
  const posts = await jsonFetch(
    `${DANBOORU}/posts.json?limit=30&tags=${encodeURIComponent(`${tags} rating:general`)}`
  )
  if (!Array.isArray(posts)) return []
  return posts
    .map((post) => post?.file_url || post?.large_file_url || post?.preview_file_url)
    .filter((url) => typeof url === 'string' && /^https?:\/\//.test(url) && /\.(png|jpe?g|webp)$/i.test(url))
}

const findImage = async (name) => {
  const fixed = SEARCHES[name]
  if (fixed) {
    const urls = await imagePosts(fixed)
    if (urls.length) return urls[Math.floor(Math.random() * urls.length)]
  }
  const tags = await jsonFetch(
    `${DANBOORU}/tags.json?limit=8&search[category]=4&search[name_matches]=${encodeURIComponent(`*${name}*`)}`
  )
  const names = Array.isArray(tags) ? tags.map((tag) => tag?.name).filter(Boolean) : []
  for (const tag of names.slice(0, 5)) {
    const urls = await imagePosts(tag)
    if (urls.length) return urls[Math.floor(Math.random() * urls.length)]
  }
  return ''
}

const fallbackImage = async () => {
  try {
    const data = await jsonFetch('https://nekos.best/api/v2/waifu?amount=1')
    return data?.results?.[0]?.url || ''
  } catch {
    return ''
  }
}

export const sendCharacter = async (name, m, { conn } = {}) => {
  const key = String(name || '').toLowerCase()
  const title = key.charAt(0).toUpperCase() + key.slice(1)
  await m.reply(config.messages.wait)
  let url = ''
  try {
    url = await findImage(key)
  } catch {
    url = ''
  }
  let fallback = false
  if (!url) {
    url = await fallbackImage()
    fallback = true
  }
  if (!url) return m.reply('⚠️ No pude encontrar la imagen. Intenta de nuevo en unos segundos.')

  const buffer = await getBuffer(url, {
    timeout: 30000,
    maxMb: 12,
    headers: { 'user-agent': UA, accept: 'image/*,*/*' }
  })
  const caption = fallback
    ? `🌸 *${title}* (imagen aleatoria)\n— ${config.botName}`
    : `🌸 *${title}*\n— ${config.botName}`
  return conn.sendMessage(m.chat, { image: buffer, caption }, { quoted: m.raw })
}
