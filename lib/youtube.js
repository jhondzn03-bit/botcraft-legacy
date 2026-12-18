import yts from 'yt-search'
import axios from 'axios'
import config from '../config.js'
import { getBuffer, getJson, postForm } from './functions.js'

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

export const extractVideoId = (input = '') => {
  const match = String(input).match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([A-Za-z0-9_-]{11})/)
  if (match) return match[1]
  if (/^[A-Za-z0-9_-]{11}$/.test(String(input).trim())) return String(input).trim()
  return ''
}

export const searchYouTube = async (query) => {
  const result = await yts(query)
  const video = result?.videos?.[0]
  if (!video) throw new Error('No encontré resultados para esa búsqueda.')
  return {
    id: video.videoId,
    title: video.title,
    url: video.url,
    duration: video.duration?.timestamp || '',
    seconds: video.duration?.seconds || 0,
    thumbnail: video.thumbnail || video.image,
    author: video.author?.name || '',
    views: video.views || 0
  }
}

/** Descarga directa validando que sea audio o video y no un error en JSON. */
const downloadDirect = async (url, type, timeout = 60000) => {
  const response = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout,
    maxRedirects: 5,
    maxContentLength: (config.downloads.maxFileMb || 64) * 1024 * 1024,
    maxBodyLength: (config.downloads.maxFileMb || 64) * 1024 * 1024,
    headers: {
      'user-agent': UA,
      accept: type === 'audio' ? 'audio/*,*/*' : 'video/*,*/*'
    }
  })
  const contentType = String(response.headers['content-type'] || '')
  const buffer = Buffer.from(response.data)
  if (/json|html|text/i.test(contentType) || buffer.length < 1000) {
    throw new Error('El proveedor no devolvió un archivo válido.')
  }
  return buffer
}

const pipedStreams = async (id) => {
  for (const base of config.downloads.pipedInstances) {
    try {
      const data = await getJson(`${String(base).replace(/\/$/, '')}/streams/${id}`, { timeout: 15000 })
      if (!data || typeof data !== 'object' || data.error) continue
      if (data.audioStreams?.length || data.videoStreams?.length) return data
    } catch {
      /* se prueba la siguiente instancia */
    }
  }
  return null
}

const customApi = async (id, type) => {
  if (!config.downloads.youtubeApi) return null
  try {
    const base = config.downloads.youtubeApi.replace(/\/$/, '')
    const data = await getJson(`${base}${base.includes('?') ? '&' : '?'}type=${type}&id=${id}`)
    if (data?.url) return { url: data.url, title: data.title }
  } catch {
    /* proveedor personalizado no disponible */
  }
  return null
}

/**
 * API pública gratuita (sin clave) que devuelve el archivo directamente:
 * MP3 128 kbps o MP4 360p. Se usa si el proveedor propio no está configurado.
 */
const freeApiDownload = async (id, type) => {
  const base = String(config.downloads.youtubeFree || '').replace(/\/$/, '')
  if (!base) return null
  try {
    const query = type === 'audio' ? 'format=mp3&bitrate=128' : 'format=mp4&quality=360'
    const buffer = await downloadDirect(`${base}/api/download/${id}?${query}`, type)
    return { buffer, mime: type === 'audio' ? 'audio/mpeg' : 'video/mp4' }
  } catch {
    /* se prueba el siguiente proveedor */
  }
  return null
}

/** YTMP3.GE: API gratuita de respaldo para audio MP3 (sin clave). */
const ytmp3Audio = async (id) => {
  try {
    const data = await postForm(
      'https://ytmp3.ge/api/convert',
      { youtube_url: `https://youtu.be/${id}`, quality: '128' },
      { timeout: 60000 }
    )
    if (!data?.success || !data.downloadUrl) return null
    const buffer = await downloadDirect(data.downloadUrl, 'audio')
    return { buffer, mime: 'audio/mpeg' }
  } catch {
    return null
  }
}

const providerError = () =>
  new Error(
    'YouTube no respondió en este momento.\n\n' +
      'Se intentaron las APIs públicas gratuitas. Intenta de nuevo en unos segundos. ' +
      'También puedes configurar tu propio proveedor con la variable YOUTUBE_API ' +
      '(recibe ?type=audio|video&id=ID y debe responder JSON {"url": "..."}).'
  )

export const getYouTubeAudio = async (query) => {
  const video = await searchYouTube(query)

  const api = await customApi(video.id, 'audio')
  if (api?.url) {
    return { ...video, buffer: await getBuffer(api.url), mime: 'audio/mp4' }
  }

  const free = await freeApiDownload(video.id, 'audio')
  if (free) return { ...video, ...free }

  const ytmp3 = await ytmp3Audio(video.id)
  if (ytmp3) return { ...video, ...ytmp3 }

  const streams = await pipedStreams(video.id)
  const audio = streams?.audioStreams
    ?.filter((stream) => stream.url && /audio/.test(stream.mimeType || ''))
    .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0]
  if (audio?.url) {
    return { ...video, buffer: await getBuffer(audio.url), mime: audio.mimeType }
  }

  // Si el proveedor solo trae video con audio incluido, play.js lo convierte a MP3.
  const muxed = streams?.videoStreams
    ?.filter((stream) => stream.url && /video\/mp4/.test(stream.mimeType || '') && stream.videoOnly !== true)
    .sort((a, b) => (a.height || 0) - (b.height || 0))[0]
  if (muxed?.url) {
    return { ...video, buffer: await getBuffer(muxed.url), mime: muxed.mimeType || 'video/mp4' }
  }

  throw providerError()
}

export const getYouTubeVideo = async (query) => {
  const video = await searchYouTube(query)

  const api = await customApi(video.id, 'video')
  if (api?.url) {
    return { ...video, buffer: await getBuffer(api.url), mime: 'video/mp4' }
  }

  const free = await freeApiDownload(video.id, 'video')
  if (free) return { ...video, ...free }

  const streams = await pipedStreams(video.id)
  const mp4 = streams?.videoStreams
    ?.filter((stream) => stream.url && /video\/mp4/.test(stream.mimeType || '') && stream.videoOnly !== true)
    .sort((a, b) => (b.height || 0) - (a.height || 0))[0]
  if (mp4?.url) {
    return { ...video, buffer: await getBuffer(mp4.url), mime: mp4.mimeType || 'video/mp4' }
  }

  throw providerError()
}
