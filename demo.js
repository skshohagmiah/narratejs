import {
  configure, text, rect, circle, line, arrow, connect,
  code, latex, axes, plotFunction, plotData, numberLine,
  wait, fadeout, render, highlight, annotate, move, scale,
  rotate, shake, pulse, spotlight, zoomIn, zoomOut, pan,
  focus, resetCamera, layout, morph, swap, group,
} from './src/index.js'

import { server, database, browser, cache, loadbalancer, user, users, container, mobile } from './diagrams/index.js'

// ── configure ────────────────────────────────────────────────────────────────
configure({ width: 1280, height: 720, background: '#0a0a18' })

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 1 · Title
// ═══════════════════════════════════════════════════════════════════════════════

text('NarrateJS', {
  id: 'title', at: [0, -50], size: 90, weight: '800', color: '#fff', animate: 'slide',
})
wait(0.3)
text('Like Manim — but for the web.', {
  id: 'sub', at: [0, 48], size: 26, color: '#475569', animate: 'fadein', animDuration: 0.7,
})
wait(2)
fadeout('all')
wait(0.5)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 2 · System Architecture
// ═══════════════════════════════════════════════════════════════════════════════

text('System Architecture', { at: [0, -300], size: 20, color: '#334155', animate: 'fadein' })
wait(0.05)

browser({ id: 'client', at: [-480, 0], label: 'Client', size: 'md', color: '#1e3a5f', animate: 'pop' })
wait(0.2)
loadbalancer({ id: 'lb', at: [-230, 0], label: 'Load Balancer', size: 'md', color: '#3b2a1a', animate: 'pop' })
wait(0.2)
server({ id: 'api', at: [20, 0], label: 'API Server', sublabel: '3× replicas', size: 'md', color: '#052e16', status: 'online', animate: 'pop' })
wait(0.2)
cache({ id: 'redis', at: [270, -120], label: 'Redis Cache', size: 'sm', color: '#2c1a00', animate: 'pop' })
wait(0.1)
database({ id: 'db', at: [270, 120], label: 'PostgreSQL', size: 'sm', color: '#1a0a2e', animate: 'pop' })
wait(0.5)

connect({ id: 'c1', from: 'client', to: 'lb',    label: 'HTTPS', color: '#3b82f6', flow: true,  animate: 'fadein' })
wait(0.15)
connect({ id: 'c2', from: 'lb',     to: 'api',   label: 'HTTP',  color: '#f59e0b', flow: true,  animate: 'fadein' })
wait(0.15)
connect({ id: 'c3', from: 'api',    to: 'redis', label: 'GET',   color: '#fb923c', flow: true,  animate: 'fadein' })
wait(0.15)
connect({ id: 'c4', from: 'api',    to: 'db',    label: 'SQL',   color: '#8b5cf6', flow: true,  animate: 'fadein' })
wait(1.2)

// Highlight cache hit
highlight({ element: 'redis', color: '#fb923c', duration: 1.8 })
wait(0.3)
text('Cache hit · 0.3 ms', { id: 'stat', at: [270, -192], size: 13, color: '#fb923c', animate: 'fadein' })
wait(2.2)
fadeout('all')
wait(0.6)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 3 · Bubble sort — "just JavaScript"
// ═══════════════════════════════════════════════════════════════════════════════

text('Just JavaScript', { at: [0, -260], size: 50, weight: '800', color: '#fff', animate: 'slide' })
wait(0.35)
text('Loops, conditions, functions — it all works naturally.', {
  at: [0, -200], size: 20, color: '#475569', animate: 'fadein',
})
wait(0.6)

const vals  = [5, 2, 8, 1, 7, 3]
const bw    = 78, bg = 14
const startX = -(vals.length*(bw+bg)-bg) / 2 + bw/2
const baseY = 60
const hues  = [210, 260, 320, 40, 160, 190]

vals.forEach((v, i) => {
  rect({ id: `bar-${i}`, at: [startX + i*(bw+bg), baseY - (v*24)/2],
    width: bw, height: v*24, radius: 6,
    color: `hsl(${hues[i]},68%,40%)`, animate: 'pop', animDuration: 0.32, animDelay: i * 0.12 })
  text(String(v), { id: `bl-${i}`, at: [startX + i*(bw+bg), baseY - v*24 - 18],
    size: 20, weight: '700', color: '#94a3b8', animate: 'fadein', animDelay: i * 0.12 })
})
wait(1.4)

let arr = [...vals]
for (let j = 0; j < arr.length - 1; j++) {
  highlight({ element: `bar-${j}`,     color: '#f87171', duration: 0.32 })
  highlight({ element: `bar-${j + 1}`, color: '#f87171', duration: 0.32 })
  wait(0.2)
  if (arr[j] > arr[j + 1]) {
    const xA = startX + j*(bw+bg), xB = startX + (j+1)*(bw+bg)
    move({ element: `bar-${j}`,     to: [xB, baseY - (arr[j]    *24)/2], duration: 0.3 })
    move({ element: `bar-${j + 1}`, to: [xA, baseY - (arr[j+1]  *24)/2], duration: 0.3 })
    move({ element: `bl-${j}`,     to: [xB, baseY - arr[j]    *24 - 18], duration: 0.3 })
    move({ element: `bl-${j + 1}`, to: [xA, baseY - arr[j+1]  *24 - 18], duration: 0.3 })
    ;[arr[j], arr[j+1]] = [arr[j+1], arr[j]]
    wait(0.36)
  }
}
highlight({ element: `bar-${arr.length - 1}`, color: '#4ade80', duration: 99 })
wait(1.8)
fadeout('all')
wait(0.6)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 4 · Code block with syntax highlighting
// ═══════════════════════════════════════════════════════════════════════════════

text('Code', { at: [0, -275], size: 50, weight: '800', color: '#fff', animate: 'slide' })
wait(0.4)

code(
`function binarySearch(arr, target) {
  let left = 0, right = arr.length - 1
  while (left <= right) {
    const mid = Math.floor((left + right) / 2)
    if (arr[mid] === target) return mid
    if (arr[mid] < target) left = mid + 1
    else right = mid - 1
  }
  return -1
}`, {
  id: 'snippet', at: [0, 30],
  language: 'javascript', theme: 'dracula',
  size: 18, highlight: [4, 5, 6],
  animate: 'type', animDuration: 0.3,
})
wait(4)
fadeout('all')
wait(0.6)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 5 · Math — axes + plotFunction
// ═══════════════════════════════════════════════════════════════════════════════

text('Math & Plots', { at: [0, -290], size: 50, weight: '800', color: '#fff', animate: 'slide' })
wait(0.4)

axes({
  id: 'ax', at: [0, 20],
  x: { from: -4, to: 4, label: 'x', ticks: 1 },
  y: { from: -2, to: 10, label: 'y', ticks: 2 },
  width: 600, height: 420,
  animate: 'fadein',
})
wait(0.4)

plotFunction({ id: 'p1', on: 'ax', fn: x => x * x, color: '#3b82f6', label: 'y = x²', animate: true })
wait(1)
plotFunction({ id: 'p2', on: 'ax', fn: x => Math.sin(x) * 3 + 4, color: '#f59e0b', label: '3sin(x)+4', animate: true })
wait(1)
plotFunction({ id: 'p3', on: 'ax', fn: x => -x * x + 8, color: '#10b981', label: '-x²+8', animate: true })
wait(2)
fadeout('all')
wait(0.6)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 6 · LaTeX equation
// ═══════════════════════════════════════════════════════════════════════════════

text('LaTeX', { at: [0, -290], size: 50, weight: '800', color: '#fff', animate: 'slide' })
wait(0.4)

latex('\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}', {
  id: 'eq1', at: [0, -60], size: 80, color: 'white', animate: 'write',
})
wait(1)
latex('E = mc^2', {
  id: 'eq2', at: [0, 60], size: 80, color: '#60a5fa', animate: 'write',
})
wait(1)
latex('\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}', {
  id: 'eq3', at: [0, 180], size: 80, color: '#34d399', animate: 'write',
})
wait(2.5)
fadeout('all')
wait(0.6)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 7 · Effects showcase
// ═══════════════════════════════════════════════════════════════════════════════

text('Effects', { at: [0, -280], size: 50, weight: '800', color: '#fff', animate: 'slide' })
wait(0.3)

circle({ id: 'ec1', at: [-350, 0], radius: 55, color: '#3b82f6', animate: 'pop' })
text('pop',   { at: [-350, 80],  size: 16, color: '#64748b', animate: 'fadein' })
wait(0.15)
circle({ id: 'ec2', at: [-170, 0], radius: 55, color: '#8b5cf6', animate: 'pop' })
text('shake', { at: [-170, 80], size: 16, color: '#64748b', animate: 'fadein' })
wait(0.15)
circle({ id: 'ec3', at: [10, 0],   radius: 55, color: '#10b981', animate: 'pop' })
text('pulse', { at: [10, 80],   size: 16, color: '#64748b', animate: 'fadein' })
wait(0.15)
circle({ id: 'ec4', at: [190, 0],  radius: 55, color: '#f59e0b', animate: 'pop' })
text('highlight', { at: [190, 80], size: 16, color: '#64748b', animate: 'fadein' })
wait(0.15)
circle({ id: 'ec5', at: [370, 0],  radius: 55, color: '#ef4444', animate: 'pop' })
text('zoom', { at: [370, 80],   size: 16, color: '#64748b', animate: 'fadein' })
wait(0.8)

shake({ element: 'ec2', amplitude: 10 })
pulse({ element: 'ec3', amplitude: 0.22, frequency: 2, duration: 3 })
highlight({ element: 'ec4', color: '#fbbf24', duration: 2 })
wait(0.5)
spotlight({ element: 'ec5', radius: 90, duration: 2 })
wait(2.2)

fadeout('all')
wait(0.6)

// ═══════════════════════════════════════════════════════════════════════════════
// loop
// ═══════════════════════════════════════════════════════════════════════════════
render('#canvas', { loop: true })
