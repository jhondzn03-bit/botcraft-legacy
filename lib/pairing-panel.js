import http from 'node:http'
import config from '../config.js'

/**
 * Panel web mínimo para pedir códigos de vinculación nuevos al instante.
 * Solo se levanta mientras la cuenta no esté vinculada, y se cierra al conectar.
 */
export const createPairingPanel = ({ getState, requestCode, onLog = console.log }) => {
  let server = null
  let port = null

  const state = {
    code: null,
    generatedAt: 0,
    number: getState().number || '',
    connected: false,
    message: ''
  }

  const json = (res, status, data) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    res.end(JSON.stringify(data))
  }

  const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${config.botName} — Vinculación</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin:0; min-height:100vh; display:grid; place-items:center; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
         background: radial-gradient(1200px 600px at 20% 0%, #17233d 0%, #0b0f17 55%, #07090d 100%); color:#e8eefc; padding:24px; }
  .card { width:min(560px, 100%); background:rgba(18,25,40,.9); border:1px solid rgba(120,170,255,.18);
          border-radius:22px; padding:28px; box-shadow:0 24px 80px rgba(0,0,0,.55); backdrop-filter: blur(8px); }
  .brand { display:flex; align-items:center; gap:12px; margin-bottom:6px; }
  .logo { width:44px; height:44px; border-radius:14px; display:grid; place-items:center; font-size:22px;
          background:linear-gradient(135deg,#2b6cff,#8a3fff); box-shadow:0 8px 24px rgba(80,120,255,.35); }
  h1 { font-size:20px; margin:0; letter-spacing:.3px; }
  .sub { color:#8fa3c8; font-size:13px; margin-top:3px; }
  .status { display:flex; align-items:center; gap:8px; margin:18px 0 6px; font-size:14px; color:#a9bcdd; }
  .dot { width:9px; height:9px; border-radius:50%; background:#f0b429; box-shadow:0 0 12px #f0b429; }
  .dot.on { background:#2ee59d; box-shadow:0 0 12px #2ee59d; }
  .code { margin:14px 0 4px; padding:22px 18px; border-radius:16px; text-align:center;
          background:#0a101c; border:1px dashed rgba(120,170,255,.35); }
  .code .value { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size:clamp(30px, 8vw, 46px);
                 letter-spacing:6px; font-weight:700; color:#fff; }
  .code .hint { color:#8fa3c8; font-size:12px; margin-top:8px; min-height:16px; }
  .number { font-size:14px; color:#b9c9e6; margin-top:10px; }
  button { width:100%; margin-top:18px; padding:15px 18px; font-size:16px; font-weight:700; border:0; border-radius:14px;
           cursor:pointer; color:#fff; background:linear-gradient(135deg,#2b6cff,#7a3cff); transition:.15s; }
  button:hover { filter:brightness(1.1); }
  button:disabled { opacity:.55; cursor:not-allowed; }
  ol { margin:18px 0 0; padding-left:20px; color:#9fb2d4; font-size:13.5px; line-height:1.65; }
  .note { margin-top:16px; padding:12px 14px; border-radius:12px; background:rgba(240,180,41,.08);
          border:1px solid rgba(240,180,41,.25); color:#e7c66a; font-size:12.5px; }
  .err { color:#ff8a8a; font-size:13px; margin-top:10px; min-height:18px; }
</style>
</head>
<body>
  <main class="card">
    <div class="brand">
      <div class="logo">${config.headerEmoji}</div>
      <div>
        <h1>${config.botName}</h1>
        <div class="sub">Vinculación por código de 8 dígitos</div>
      </div>
    </div>

    <div class="status"><span class="dot" id="dot"></span><span id="status">Esperando vinculación…</span></div>
    <div class="number" id="number">Número: +${state.number || '—'}</div>

    <div class="code">
      <div class="value" id="code">— — — —</div>
      <div class="hint" id="hint">Pulsa el botón para generar un código</div>
    </div>

    <button id="generate">Generar código nuevo</button>
    <div class="err" id="err"></div>

    <ol>
      <li>Abre WhatsApp en el teléfono con la cuenta <b id="num2">+${state.number || ''}</b>.</li>
      <li>Dispositivos vinculados → Vincular un dispositivo.</li>
      <li>Elige <b>Vincular con número de teléfono</b>.</li>
      <li>Pulsa el botón y escribe el código en menos de 60 segundos.</li>
    </ol>

    <div class="note">El código caduca en ~60 s y solo puede usarse una vez. Si falla, genera otro y escríbelo más rápido.</div>
  </main>
<script>
  let expiresAt = 0
  const $ = (id) => document.getElementById(id)
  const pretty = (code) => code ? code.slice(0,4) + '-' + code.slice(4) : '— — — —'

  const render = (data) => {
    if (data.number) { $('number').textContent = 'Número: +' + data.number; $('num2').textContent = '+' + data.number }
    $('dot').classList.toggle('on', !!data.connected)
    $('status').textContent = data.connected ? 'Bot conectado ✅' : 'Esperando vinculación…'
    $('generate').disabled = !!data.connected
    if (data.message === 'rate-limited') {
      $('code').textContent = '— — — —'
      $('hint').textContent = 'WhatsApp limitó los intentos. Espera antes de pedir otro código.'
      expiresAt = 0
    } else if (data.code) {
      $('code').textContent = pretty(data.code)
      expiresAt = data.at + 60000
    }
  }

  setInterval(() => {
    if (!expiresAt) return
    const left = Math.max(0, Math.round((expiresAt - Date.now()) / 1000))
    $('hint').textContent = left > 0 ? 'Válido ' + left + ' s' : 'Caducado — genera otro código'
  }, 500)

  $('generate').onclick = async () => {
    $('err').textContent = ''
    $('hint').textContent = 'Generando código…'
    $('generate').disabled = true
    try {
      const res = await fetch('/api/code', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'No se pudo generar el código')
      render(data)
    } catch (error) {
      $('err').textContent = error.message
    } finally {
      $('generate').disabled = false
    }
  }

  const poll = async () => {
    try { render(await (await fetch('/api/status')).json()) } catch {}
  }
  poll()
  setInterval(poll, 2500)
</script>
</body>
</html>`

  const start = (desiredPort = Number(process.env.PORT) || 3000) =>
    new Promise((resolve, reject) => {
      if (server) return resolve(port)
      server = http.createServer(async (req, res) => {
        const url = new URL(req.url, 'http://localhost')

        if (url.pathname === '/api/status') {
          return json(res, 200, {
            connected: getState().connected,
            number: getState().number || state.number,
            code: state.code,
            at: state.generatedAt,
            message: state.message
          })
        }

        if (url.pathname === '/api/code' && req.method === 'POST') {
          try {
            const result = await requestCode()
            state.code = result.code
            state.generatedAt = result.at
            state.number = result.number || state.number
            return json(res, 200, { code: state.code, at: state.generatedAt, number: state.number })
          } catch (error) {
            return json(res, 409, { error: error.message })
          }
        }

        if (url.pathname !== '/') {
          res.writeHead(404, { 'content-type': 'text/plain' })
          return res.end('No encontrado')
        }

        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
        res.end(html)
      })

      server.once('error', reject)
      server.listen(desiredPort, '0.0.0.0', () => {
        port = server.address().port
        onLog(`Panel de vinculación: http://localhost:${port}`)
        resolve(port)
      })
    })

  const close = () =>
    new Promise((resolve) => {
      if (!server) return resolve()
      server.close(() => resolve())
      server = null
    })

  const setState = (patch) => Object.assign(state, patch)

  return { start, close, setState, get state() { return state } }
}
