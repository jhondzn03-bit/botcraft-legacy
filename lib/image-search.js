/**
 * Búsqueda en Bing (web e imágenes) sin clave de API.
 * Se usa para wallpapers, búsqueda de stickers y comandos de búsqueda.
 */
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

export const bingSearch = async (query, limit = 5) => {
  const response = await fetch(`https://www.bing.com/search?q=${encodeURIComponent(query)}&setlang=es`, {
    signal: AbortSignal.timeout(15000),
    headers: { 'user-agent': UA, 'accept-language': 'es-ES,es;q=0.9' }
  })
  if (!response.ok) throw new Error(`Bing respondió ${response.status}`)
  const html = await response.text()
  const results = []
  const blocks = html.match(/<li class="b_algo"[\s\S]*?<\/li>/g) || []
  for (const block of blocks) {
    const link = (block.match(/<h2[^>]*>\s*<a[^>]*href="([^"]+)"/) || [])[1] || ''
    const title = (block.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1]?.replace(/<[^>]+>/g, '').trim() || ''
    const snippet = (block.match(/<p[^>]*>([\s\S]*?)<\/p>/) || [])[1]?.replace(/<[^>]+>/g, '').trim() || ''
    const url = link.replace(/&amp;/g, '&')
    if (url && !results.some((item) => item.url === url)) results.push({ title, url, snippet })
    if (results.length >= limit) break
  }
  return results
}

export const bingImages = async (query, limit = 8) => {
  const response = await fetch(
    `https://www.bing.com/images/search?q=${encodeURIComponent(query)}&form=HDRSC2&first=1&adlt=strict`,
    {
      signal: AbortSignal.timeout(15000),
      headers: { 'user-agent': UA, 'accept-language': 'es-ES,es;q=0.9' }
    }
  )
  if (!response.ok) throw new Error(`Bing Imágenes respondió ${response.status}`)
  const html = await response.text()
  const urls = []
  const regex = /murl&quot;:&quot;(https?:\/\/[^&]+?)&quot;/g
  let match
  while ((match = regex.exec(html)) && urls.length < limit) {
    const url = match[1]
      .replace(/\\u0026/g, '&')
      .replace(/\\\//g, '/')
      .replace(/&amp;/g, '&')
    if (/\.(jpe?g|png|webp|gif)(\?|$)/i.test(url) && !urls.includes(url)) urls.push(url)
  }
  return urls
}
