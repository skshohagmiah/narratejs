import {
  configure, wait, text, rect, fadeout, render,
  highlight, connect, annotate, layout, move, pulse, shake,
} from '../src/index.js'

import {
  server, database, browser, mobile, cdn,
  loadbalancer, cache, user, container, internet, gateway,
} from '../diagrams/index.js'

configure({ width: 1280, height: 720, background: '#0a0a18' })

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 1 · Title
// ═══════════════════════════════════════════════════════════════════════════════

text('How Netflix Streaming Works', {
  id: 'title', at: [0, -40], size: 58, weight: '800', color: '#fff', animate: 'slide',
})
wait(0.3)
text('A simplified system design walkthrough', {
  id: 'sub', at: [0, 40], size: 22, color: '#94a3b8', animate: 'fadein',
})
wait(2.5)
fadeout('all')
wait(0.5)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 2 · Client side
// ═══════════════════════════════════════════════════════════════════════════════

text('Step 1: The Client', {
  id: 'step1', at: [0, -290], size: 22, weight: '600', color: '#60a5fa', animate: 'fadein',
})

mobile({ id: 'phone', at: [-500, 20],  label: 'Mobile App',   size: 'md', color: '#1e3a5f', animate: 'pop' })
browser({ id: 'web',  at: [-500, -90], label: 'Web Browser',  size: 'sm', color: '#1e3a5f', animate: 'pop' })
user({ id: 'viewer',  at: [-500, 130], label: 'You',          size: 'sm', color: '#064e3b', animate: 'pop' })
wait(1.5)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 3 · API Gateway
// ═══════════════════════════════════════════════════════════════════════════════

fadeout('step1')
text('Step 2: API Gateway', {
  id: 'step2', at: [0, -290], size: 22, weight: '600', color: '#60a5fa', animate: 'fadein',
})

gateway({ id: 'gw', at: [-230, 20], label: 'API Gateway', sublabel: 'Auth + Routing', size: 'md', color: '#2d1b69', animate: 'pop' })
wait(0.4)

connect({ id: 'cph', from: 'phone', to: 'gw', label: 'HTTPS', color: '#3b82f6', flow: true, animate: 'fadein' })
connect({ id: 'cwb', from: 'web',   to: 'gw', label: 'HTTPS', color: '#3b82f6', flow: true, animate: 'fadein' })
wait(1.5)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 4 · Microservices
// ═══════════════════════════════════════════════════════════════════════════════

fadeout('step2')
text('Step 3: Microservices', {
  id: 'step3', at: [0, -290], size: 22, weight: '600', color: '#60a5fa', animate: 'fadein',
})

server({ id: 'auth',    at: [20, -120], label: 'Auth Service',      size: 'sm', color: '#1e3a5f', status: 'online', animate: 'pop' })
server({ id: 'catalog', at: [20,    0], label: 'Catalog Service',   size: 'sm', color: '#064e3b', status: 'online', animate: 'pop' })
server({ id: 'stream',  at: [20,  120], label: 'Streaming Service', size: 'sm', color: '#2c1a00', status: 'online', animate: 'pop' })
wait(0.4)

connect({ id: 'cga', from: 'gw', to: 'auth',    label: 'Verify',  color: '#8b5cf6', flow: true, animate: 'fadein' })
wait(0.15)
connect({ id: 'cgc', from: 'gw', to: 'catalog', label: 'Browse',  color: '#10b981', flow: true, animate: 'fadein' })
wait(0.15)
connect({ id: 'cgs', from: 'gw', to: 'stream',  label: 'Play',    color: '#f59e0b', flow: true, animate: 'fadein' })
wait(1.5)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 5 · Data layer
// ═══════════════════════════════════════════════════════════════════════════════

fadeout('step3')
text('Step 4: Data Layer', {
  id: 'step4', at: [0, -290], size: 22, weight: '600', color: '#60a5fa', animate: 'fadein',
})

database({ id: 'userdb',  at: [270, -120], label: 'User DB',     size: 'sm', color: '#1a0a2e', animate: 'pop' })
cache({    id: 'redis',   at: [270,    0], label: 'Redis Cache', size: 'sm', color: '#2c1a00', animate: 'pop' })
database({ id: 'videodb', at: [270,  120], label: 'Video DB',    size: 'sm', color: '#052e16', animate: 'pop' })
wait(0.3)

connect({ id: 'caud', from: 'auth',    to: 'userdb',  label: 'read/write', color: '#8b5cf6', flow: true, animate: 'fadein' })
connect({ id: 'ccr',  from: 'catalog', to: 'redis',   label: 'cache',      color: '#fb923c', flow: true, animate: 'fadein' })
connect({ id: 'csvd', from: 'stream',  to: 'videodb', label: 'metadata',   color: '#f59e0b', flow: true, animate: 'fadein' })
wait(1.2)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 6 · CDN
// ═══════════════════════════════════════════════════════════════════════════════

fadeout('step4')
text('Step 5: CDN Edge Servers', {
  id: 'step5', at: [0, -290], size: 22, weight: '600', color: '#60a5fa', animate: 'fadein',
})

cdn({ id: 'cdn1', at: [520, -80], label: 'Edge · US', size: 'sm', color: '#1e3a5f', animate: 'pop' })
cdn({ id: 'cdn2', at: [520,  80], label: 'Edge · EU', size: 'sm', color: '#1e3a5f', animate: 'pop' })
wait(0.3)

connect({ id: 'csc1', from: 'stream', to: 'cdn1', label: 'origin pull', color: '#f59e0b', flow: true, animate: 'fadein' })
connect({ id: 'csc2', from: 'stream', to: 'cdn2', label: 'origin pull', color: '#f59e0b', flow: true, animate: 'fadein' })
wait(0.2)
connect({ id: 'cc1p', from: 'cdn1', to: 'phone', label: 'Video stream', color: '#4ade80', flow: true, animate: 'fadein' })
connect({ id: 'cc2w', from: 'cdn2', to: 'web',   label: 'Video stream', color: '#4ade80', flow: true, animate: 'fadein' })
wait(1.5)

pulse({ element: 'cdn1', amplitude: 0.1, frequency: 1.5, duration: 2 })
pulse({ element: 'cdn2', amplitude: 0.1, frequency: 1.5, duration: 2 })
wait(2)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 7 · Request journey highlight
// ═══════════════════════════════════════════════════════════════════════════════

fadeout('step5')
text('Request Journey:', {
  id: 'step6', at: [0, -290], size: 22, weight: '600', color: '#f59e0b', animate: 'fadein',
})

const journey = ['phone', 'gw', 'auth', 'userdb', 'catalog', 'redis', 'stream', 'videodb', 'cdn1', 'phone']
journey.forEach(id => {
  highlight({ element: id, color: '#fbbf24', duration: 0.5 })
  wait(0.5)
})
wait(1)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 8 · Summary stats
// ═══════════════════════════════════════════════════════════════════════════════

fadeout('all')
wait(0.5)

text('Key Numbers', {
  id: 'heading', at: [0, -270], size: 48, weight: '800', color: '#fff', animate: 'slide',
})
wait(0.4)

// Stat boxes — centered in a 4-column row
const stats = [
  { id: 'box1', bigText: '220M+',  label: 'subscribers',        color: '#1e3a5f' },
  { id: 'box2', bigText: '15%',    label: 'of global internet',  color: '#064e3b' },
  { id: 'box3', bigText: '~3ms',   label: 'cache response',      color: '#2c1a00' },
  { id: 'box4', bigText: '30+',    label: 'edge locations',      color: '#1a0a2e' },
]

const boxW = 220, boxH = 130
const totalW = stats.length * boxW + (stats.length - 1) * 20
const startX = -totalW / 2 + boxW / 2

stats.forEach(({ id, bigText, label, color }, i) => {
  const x = startX + i * (boxW + 20)
  rect({ id,              at: [x, 20],  width: boxW, height: boxH, radius: 14, color, animate: 'pop' })
  text(bigText, {         at: [x, 5],   size: 36, weight: '800', color: '#fff',     animate: 'fadein' })
  text(label,   {         at: [x, 45],  size: 14,                color: '#94a3b8',  animate: 'fadein' })
})

wait(2.5)
fadeout('all')
wait(0.8)

// ─────────────────────────────────────────────────────────────────────────────
render('#canvas', { loop: true })
