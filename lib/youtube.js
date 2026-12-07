import yts from 'yt-search'
import config from '../config.js'
import { getBuffer, getJson } from './functions.js'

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

const pipedStreams = async (id) => {
  const instances = [...config.downloads.pipedInstances]
  for (const base of instances) {
    try {
      const data = await getJson(`${base.replace(/\/$/, '')}/streams/${id}`, { timeout: 15000 })
      if (data?.audioStreams?.length || data?.videoStreams?.length) return data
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

const providerError = () =>
  new Error(
    'El proveedor de YouTube no está disponible en este momento.\n\n' +
      'YouTube bloquea muchas IP de hosting. Puedes configurar otro proveedor con la variable YOUTUBE_API ' +
      '(recibe ?type=audio|video&id=ID y debe responder JSON {"url": "..."}).'
  )

export const getYouTubeAudio = async (query) => {
  const video = await searchYouTube(query)

  const api = await customApi(video.id, 'audio')
  if (api?.url) {
    return { ...video, buffer: await getBuffer(api.url), mime: 'audio/mp4' }
  }

  const streams = await pipedStreams(video.id)
  const audio = streams?.audioStreams
    ?.filter((stream) => stream.url && /audio/.test(stream.mimeType || ''))
    .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0]
  if (audio?.url) {
    return { ...video, buffer: await getBuffer(audio.url), mime: audio.mimeType }
  }

  throw providerError()
}

export const getYouTubeVideo = async (query) => {
  const video = await searchYouTube(query)

  const api = await customApi(video.id, 'video')
  if (api?.url) {
    return { ...video, buffer: await getBuffer(api.url), mime: 'video/mp4' }
  }

  const streams = await pipedStreams(video.id)
  const mp4 = streams?.videoStreams
    ?.filter((stream) => stream.url && /video\/mp4/.test(stream.mimeType || '') && stream.videoOnly !== true)
    .sort((a, b) => (b.height || 0) - (a.height || 0))[0]
  if (mp4?.url) {
    return { ...video, buffer: await getBuffer(mp4.url), mime: mp4.mimeType }
  }

  throw providerError()
}
