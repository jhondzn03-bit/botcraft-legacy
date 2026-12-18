import config from '../../config.js'

const DAY = 24 * 60 * 60 * 1000

// Secciones de la tienda: clave del comando y nombre visible.
export const SECTIONS = [
  { key: 'pago', label: 'Pagos' },
  { key: 'pago2', label: 'Pagos 2' },
  { key: 'stock', label: 'Stock' },
  { key: 'stock2', label: 'Stock 2' },
  { key: 'stock3', label: 'Stock 3' },
  { key: 'netflix', label: 'Netflix' },
  { key: 'peliculas', label: 'Películas' },
  { key: 'promo', label: 'Promo' },
  { key: 'soporte', label: 'Soporte' },
  { key: 'canvas', label: 'Canvas' },
  { key: 'combos', label: 'Combos' },
  { key: 'diamantes', label: 'Diamantes' },
  { key: 'seguidores', label: 'Seguidores' },
  { key: 'duos', label: 'Dúos' },
  { key: 'trios', label: 'Tríos' },
  { key: 'lotes', label: 'Lotes' },
  { key: 'tramites', label: 'Trámites' },
  { key: 'diamantes2', label: 'Diamantes 2' },
  { key: 'maxeos', label: 'Maxeos' },
  { key: 'likes', label: 'Likes FF' },
  { key: 'pases', label: 'Pases' },
  { key: 'fragmentos', label: 'Fragmentos' },
  { key: 'stock4', label: 'Stock 4' }
]

const SECTION_BY_KEY = new Map(SECTIONS.map((section) => [section.key, section]))

// Alias: cada sección muestra con su clave y se configura con "set" + clave.
const SECTION_ALIASES = SECTIONS.flatMap((section) => [section.key, `set${section.key}`])

export const SHOP_ALIASES = [
  'menushop',
  'shopstatus',
  'shopdel',
  'addfactura',
  'facturapaga',
  'verfactura',
  'delfactura',
  ...SECTION_ALIASES
]

const freshShop = () => ({
  enabled: false,
  sections: {},
  facturas: [],
  nextFactura: 1
})

const getShop = (chat) => {
  if (!chat) return freshShop()
  if (!chat.shop || typeof chat.shop !== 'object') chat.shop = freshShop()
  const shop = chat.shop
  if (!shop.sections || typeof shop.sections !== 'object') shop.sections = {}
  if (!Array.isArray(shop.facturas)) shop.facturas = []
  if (!Number(shop.nextFactura)) shop.nextFactura = 1
  return shop
}

const configuredKeys = (shop) =>
  SECTIONS.filter((section) => String(shop.sections?.[section.key] || '').trim()).map((section) => section.key)

const canManage = (ctx) => Boolean(ctx?.isOwner || ctx?.isAdmin)

const stamp = (time) =>
  new Date(time).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' })

const statusText = (prefix, chat, shop) => {
  const configured = configuredKeys(shop)
  const missing = SECTIONS.filter((section) => !configured.includes(section.key))
  const group = chat?.subject || ''
  return [
    `「◈」 TIENDA`,
    `◈ Estado › ${shop.enabled ? 'activado' : 'desactivado'}`,
    ...(group ? [`◈ Grupo › ${group}`] : []),
    `◈ Configurados › ${configured.length}/${SECTIONS.length}`,
    '',
    missing.length
      ? `◈ Faltan › ${missing.map((section) => section.label).join(', ')}`
      : '✅ Todas las secciones están configuradas.',
    '',
    `Usa *${prefix}menushop* para ver todos los comandos.`
  ].join('\n')
}

const menuText = (prefix, chat, shop) => {
  const configured = configuredKeys(shop)
  const group = chat?.subject || ''
  const line = (command, description) => `│ ◦ *${prefix}${command}*` + `\n│ │ ${description}`

  return [
    `「◈」 Extras`,
    `◈ Módulo › Shop / Ventas`,
    `◈ Estado › ${shop.enabled ? 'activado' : 'desactivado'}`,
    ...(group ? [`◈ Grupo › ${group}`] : []),
    '',
    '「◈」 TIENDA',
    `◈ Estado › ${shop.enabled ? 'activado' : 'desactivado'}`,
    ...(group ? [`◈ Grupo › ${group}`] : []),
    `◈ Configurados › ${configured.length}/${SECTIONS.length}`,
    '',
    '╭─〔 CONTROL 〕',
    line('shop on', 'Activa la tienda en este grupo'),
    line('shop off', 'Apaga la tienda en este grupo'),
    line('shopstatus', 'Revisa qué secciones faltan'),
    '╰────────────',
    '',
    '╭─〔 PRODUCTOS 〕',
    ...SECTIONS.map((section) => line(section.key, section.label)),
    '╰────────────',
    '',
    '╭─〔 CONFIGURACIÓN 〕',
    ...SECTIONS.map((section) => line(`set${section.key}`, `Guardar ${section.label}`)),
    '╰────────────',
    '',
    '╭─〔 FACTURAS 〕',
    line('addfactura <cliente> <días>', 'Crear factura de ciclo'),
    line('facturapaga <id>', 'Renovar o marcar pago'),
    line('verfactura', 'Listar facturas'),
    line('delfactura <id|all>', 'Borrar facturas'),
    '╰────────────',
    '',
    '╭─〔 LIMPIEZA 〕',
    line('shopdel <sección>', 'Borra solo una sección'),
    line('shopdel all', 'Limpia toda la tienda'),
    '╰────────────',
    '',
    `> ${config.botName}`,
    '> Shop / Ventas'
  ].join('\n')
}

const parseDays = (value, fallback = 30) => {
  const days = Number(String(value || '').replace(',', '.'))
  return Number.isFinite(days) && days > 0 ? Math.ceil(days) : fallback
}

const facturaLine = (factura, now = Date.now()) => {
  const restante = Math.ceil((factura.vence - now) / DAY)
  const vencida = factura.vence < now && factura.estado !== 'pagada'
  const estado = vencida ? 'VENCIDA' : factura.estado === 'pagada' ? 'PAGADA' : 'PENDIENTE'
  const vence = restante >= 0 ? `vence en ${restante} día(s)` : `venció hace ${Math.abs(restante)} día(s)`
  return [
    `• *#${factura.id}* · ${factura.cliente}`,
    `  ${estado} · ${vence} (${stamp(factura.vence)}) · ciclo ${factura.ciclo} días`,
    ...(factura.nota ? [`  📝 ${factura.nota}`] : [])
  ].join('\n')
}

export default {
  name: 'shop',
  alias: SHOP_ALIASES,
  category: 'admin',
  desc: 'Tienda del grupo: activar, configurar secciones, facturas y limpieza',
  usage: 'shop <on|off|status> | menushop | set<sección> <texto> | <sección> | addfactura <cliente> <días> | facturapaga <id> | verfactura | delfactura <id|all> | shopdel <sección|all>',
  group: true,
  cooldown: 2,
  async run(m, ctx) {
    const { conn, chat, command, args = [], text = '', prefix = '.' } = ctx || {}
    const p = prefix || '.'
    const cmd = String(command || 'shop').toLowerCase()
    const shop = getShop(chat)
    const save = () => ctx?.db?.scheduleSave?.(2000)

    const section = SECTION_BY_KEY.get(cmd)
    if (section) {
      if (!shop.enabled && !canManage(ctx)) {
        return m.reply(`🚫 La tienda de este grupo está desactivada. Un administrador puede activarla con *${p}shop on*.`)
      }
      const content = String(shop.sections[section.key] || '').trim()
      if (!content) {
        return m.reply(`❌ La sección *${section.label}* todavía no está configurada.\nUn administrador puede guardarla con *${p}set${section.key} <texto>*.`)
      }
      const body = [
        `🛒 *${config.botName} · ${section.label}*`,
        '',
        content,
        '',
        `— ${config.botName}`
      ].join('\n')
      return conn.sendMessage(m.chat, { text: body }, { quoted: m.raw })
    }

    if (cmd.startsWith('set') && SECTION_BY_KEY.has(cmd.slice(3))) {
      const target = SECTION_BY_KEY.get(cmd.slice(3))
      if (!canManage(ctx)) return m.reply(config.messages.onlyAdmin)
      if (!text.trim()) {
        return m.reply(`✏️ Escribe el contenido de *${target.label}*.\nUso: *${p}${cmd} <texto>*\nPuedes usar varias líneas.`)
      }
      shop.sections[target.key] = text.trim()
      save()
      return m.reply(`✅ Sección *${target.label}* guardada (${configuredKeys(shop).length}/${SECTIONS.length}).`)
    }

    if (cmd === 'shopstatus') {
      if (!canManage(ctx)) return m.reply(config.messages.onlyAdmin)
      return m.reply(statusText(p, { ...chat, subject: ctx?.metadata?.subject }, shop))
    }

    if (cmd === 'menushop') {
      return m.reply(menuText(p, { ...chat, subject: ctx?.metadata?.subject }, shop))
    }

    if (cmd === 'shopdel') {
      if (!canManage(ctx)) return m.reply(config.messages.onlyAdmin)
      const target = String(args[0] || '').toLowerCase().replace(/^\./, '')
      if (!target) {
        return m.reply(
          [
            `🧹 *Limpiar tienda*`,
            '',
            `Uso: *${p}shopdel <sección>* o *${p}shopdel all*`,
            `Secciones: ${SECTIONS.map((item) => item.key).join(', ')}`
          ].join('\n')
        )
      }
      if (target === 'all' || target === 'todo' || target === 'toda') {
        if (chat) chat.shop = freshShop()
        save()
        return m.reply('🧹 Tienda limpiada por completo (secciones y facturas).')
      }
      const found = SECTION_BY_KEY.get(target) ||
        SECTIONS.find((item) => item.label.toLowerCase() === target)
      if (!found) return m.reply(`❌ No existe la sección *${target}*. Usa *${p}shopdel all* o una de: ${SECTIONS.map((item) => item.key).join(', ')}.`)
      if (!shop.sections[found.key]) return m.reply(`ℹ️ La sección *${found.label}* ya estaba vacía.`)
      delete shop.sections[found.key]
      save()
      return m.reply(`🧹 Sección *${found.label}* borrada.`)
    }

    if (cmd === 'addfactura') {
      if (!canManage(ctx)) return m.reply(config.messages.onlyAdmin)
      const cliente = String(args[0] || '').trim()
      if (!cliente) {
        return m.reply(`🧾 Uso: *${p}addfactura <cliente> <días> [nota]*\nEjemplo: *${p}addfactura Ana 30 Netflix*`)
      }
      const daysArg = args[1] && /^\d+([.,]\d+)?$/.test(args[1]) ? args[1] : null
      const ciclo = parseDays(daysArg)
      const nota = daysArg ? args.slice(2).join(' ').trim() : args.slice(1).join(' ').trim()
      const now = Date.now()
      const factura = {
        id: shop.nextFactura,
        cliente,
        ciclo,
        nota,
        creada: now,
        vence: now + ciclo * DAY,
        ultimoPago: null,
        estado: 'pendiente'
      }
      shop.nextFactura = Number(shop.nextFactura || 1) + 1
      shop.facturas.push(factura)
      save()
      return m.reply(
        [
          '🧾 *Factura creada*',
          '',
          facturaLine(factura, now),
          '',
          `Márcala como pagada con *${p}facturapaga ${factura.id}*.`
        ].join('\n')
      )
    }

    if (cmd === 'facturapaga') {
      if (!canManage(ctx)) return m.reply(config.messages.onlyAdmin)
      const id = Number(String(args[0] || '').replace(/^#/, ''))
      if (!id) return m.reply(`🧾 Uso: *${p}facturapaga <id>* (mira los IDs con *${p}verfactura*)`)
      const factura = shop.facturas.find((item) => Number(item.id) === id)
      if (!factura) return m.reply(`❌ No encontré la factura *#${id}*.`)
      const now = Date.now()
      const base = Math.max(factura.vence || now, now)
      factura.vence = base + factura.ciclo * DAY
      factura.ultimoPago = now
      factura.estado = 'pagada'
      save()
      return m.reply(`✅ Factura *#${factura.id}* de ${factura.cliente} renovada.\n\n${facturaLine(factura, now)}`)
    }

    if (cmd === 'verfactura') {
      if (!canManage(ctx)) return m.reply(config.messages.onlyAdmin)
      if (!shop.facturas.length) return m.reply(`🧾 No hay facturas registradas.\nCrea una con *${p}addfactura <cliente> <días>*.`)
      const now = Date.now()
      return m.reply(
        [
          `🧾 *FACTURAS · ${shop.facturas.length}*`,
          '',
          ...shop.facturas.map((factura) => facturaLine(factura, now)),
          '',
          `Renovar: *${p}facturapaga <id>* · Borrar: *${p}delfactura <id>*`
        ].join('\n')
      )
    }

    if (cmd === 'delfactura') {
      if (!canManage(ctx)) return m.reply(config.messages.onlyAdmin)
      const raw = String(args[0] || '').toLowerCase().replace(/^#/, '')
      if (!raw) return m.reply(`🧾 Uso: *${p}delfactura <id>* o *${p}delfactura all*`)
      if (raw === 'all' || raw === 'todo' || raw === 'todas') {
        const total = shop.facturas.length
        shop.facturas = []
        save()
        return m.reply(`🧹 Facturas borradas: ${total}.`)
      }
      const id = Number(raw)
      const before = shop.facturas.length
      shop.facturas = shop.facturas.filter((item) => Number(item.id) !== id)
      if (shop.facturas.length === before) return m.reply(`❌ No encontré la factura *#${raw}*.`)
      save()
      return m.reply(`🧹 Factura *#${id}* borrada.`)
    }

    // Comando principal: .shop [on|off|status]
    const option = String(args[0] || '').toLowerCase()
    if (option === 'on') {
      if (!canManage(ctx)) return m.reply(config.messages.onlyAdmin)
      shop.enabled = true
      save()
      return m.reply(
        [
          `「◈」 Extras`,
          `◈ Módulo › Shop / Ventas`,
          `◈ Estado › activado`,
          ...(ctx?.metadata?.subject ? [`◈ Grupo › ${ctx.metadata.subject}`] : []),
          '',
          '⟡ Listo',
          `╎ Usa *${p}menushop* para ver todos los comandos.`
        ].join('\n')
      )
    }
    if (option === 'off') {
      if (!canManage(ctx)) return m.reply(config.messages.onlyAdmin)
      shop.enabled = false
      save()
      return m.reply('🚫 Tienda desactivada en este grupo.')
    }
    if (option === 'status') {
      if (!canManage(ctx)) return m.reply(config.messages.onlyAdmin)
      return m.reply(statusText(p, { ...chat, subject: ctx?.metadata?.subject }, shop))
    }
    if (option) {
      return m.reply(`⚙️ Uso: *${p}shop on*, *${p}shop off* o *${p}shop status*.\nPara ver el menú: *${p}menushop*`)
    }
    return m.reply(menuText(p, { ...chat, subject: ctx?.metadata?.subject }, shop))
  }
}
