import { initDatabase, db } from '../lib/database.js'
import welcomePlugin from '../plugins/admin/welcome.js'

await initDatabase()
const id = '120363412812860954@g.us'
const chat = db.chat(id)
const replies = []
const m = { chat: id, reply: async (t) => { replies.push(t); return t }, mentionedJid: [], quoted: null }
const ctx = { command: 'welcome', args: ['on'], text: 'on', chat, prefix: '.', conn: { user: { id: 'bot' } }, metadata: null }
await welcomePlugin.run(m, ctx)
console.log('replies:', replies)
console.log('welcome after:', db.chat(id).welcome)