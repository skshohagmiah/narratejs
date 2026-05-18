import {
  configure, text, rect, circle, connect, wait,
  fadeout, render, highlight, annotate, move,
} from './src/index.js'

configure({
  width: 1280,
  height: 720,
  background: '#0a0a18',
})

// ── Scene 1 · Title ──────────────────────────────────────────────────────────

text('NarrateJS', {
  id: 'title',
  at: [0, -40],
  size: 86,
  weight: '800',
  color: '#ffffff',
  animate: 'slide',
})
wait(0.35)

text('Write code.  Tell stories.  Export video.', {
  id: 'subtitle',
  at: [0, 52],
  size: 26,
  color: '#475569',
  animate: 'fadein',
  animDuration: 0.6,
})
wait(2.2)
fadeout('all')
wait(0.6)

// ── Scene 2 · System architecture diagram ───────────────────────────────────

text('A real-time request', {
  id: 'caption',
  at: [0, -285],
  size: 20,
  color: '#334155',
  animate: 'fadein',
})
wait(0.1)

// ── Nodes ──

rect({
  id: 'browser',
  at: [-470, 0],
  width: 180, height: 82, radius: 14,
  color: '#1e3a5f',
  border: { color: 'rgba(96,165,250,0.3)', width: 1 },
  animate: 'pop',
})
text('Browser', {
  id: 'browser-lbl',
  at: [-470, 0],
  size: 20, weight: '600', color: '#93c5fd',
  animate: 'fadein', animDuration: 0.3,
})
wait(0.25)

rect({
  id: 'lb',
  at: [-210, 0],
  width: 170, height: 82, radius: 14,
  color: '#312e2e',
  border: { color: 'rgba(251,191,36,0.3)', width: 1 },
  animate: 'pop',
})
text('Load Balancer', {
  id: 'lb-lbl',
  at: [-210, 0],
  size: 18, weight: '600', color: '#fbbf24',
  animate: 'fadein', animDuration: 0.3,
})
wait(0.25)

rect({
  id: 'api',
  at: [60, 0],
  width: 170, height: 82, radius: 14,
  color: '#052e16',
  border: { color: 'rgba(52,211,153,0.3)', width: 1 },
  animate: 'pop',
})
text('API Server', {
  id: 'api-lbl',
  at: [60, 0],
  size: 20, weight: '600', color: '#34d399',
  animate: 'fadein', animDuration: 0.3,
})
wait(0.25)

// Cache — upper right
rect({
  id: 'cache',
  at: [320, -130],
  width: 160, height: 76, radius: 14,
  color: '#2c1a00',
  border: { color: 'rgba(251,146,60,0.3)', width: 1 },
  animate: 'pop',
})
text('Cache', {
  id: 'cache-lbl',
  at: [320, -130],
  size: 20, weight: '600', color: '#fb923c',
  animate: 'fadein', animDuration: 0.3,
})
wait(0.2)

// Database — lower right
rect({
  id: 'db',
  at: [320, 110],
  width: 160, height: 76, radius: 14,
  color: '#1a0a2e',
  border: { color: 'rgba(167,139,250,0.3)', width: 1 },
  animate: 'pop',
})
text('Database', {
  id: 'db-lbl',
  at: [320, 110],
  size: 20, weight: '600', color: '#a78bfa',
  animate: 'fadein', animDuration: 0.3,
})
wait(0.55)

// ── Connections ──

connect({
  id: 'c-browser-lb',
  from: 'browser', to: 'lb',
  label: 'HTTPS', color: '#3b82f6',
  flow: true, animate: 'fadein',
})
wait(0.2)

connect({
  id: 'c-lb-api',
  from: 'lb', to: 'api',
  label: 'HTTP', color: '#f59e0b',
  flow: true, animate: 'fadein',
})
wait(0.2)

connect({
  id: 'c-api-cache',
  from: 'api', to: 'cache',
  label: 'GET', color: '#fb923c',
  flow: true, animate: 'fadein',
})
wait(0.2)

connect({
  id: 'c-api-db',
  from: 'api', to: 'db',
  label: 'SQL', color: '#8b5cf6',
  flow: true, animate: 'fadein',
})
wait(1.2)

// ── Highlight the cache as a hit ──

highlight({ element: 'cache', color: '#fb923c', duration: 2 })
wait(0.3)

text('Cache hit  ↗  0.3ms', {
  id: 'stat',
  at: [320, -192],
  size: 14, weight: '600', color: '#fb923c',
  animate: 'fadein', animDuration: 0.3,
})
wait(2.2)

fadeout('all')
wait(0.8)

// ── Scene 3 · "Just JavaScript" ─────────────────────────────────────────────

text('Just JavaScript', {
  id: 'code-title',
  at: [0, -220],
  size: 46, weight: '800', color: '#fff',
  animate: 'slide',
})
wait(0.4)

text('Loops, conditions, functions — everything works naturally.', {
  at: [0, -158],
  size: 20, color: '#475569',
  animate: 'fadein',
})
wait(0.6)

// Bubble-sort bars
const values = [5, 2, 8, 1, 7, 3]
const barW   = 80, gap = 16, total = values.length * (barW + gap) - gap
const startX = -total / 2 + barW / 2
const baseY  = 60

const hues = [210, 260, 320, 40, 160, 190]
values.forEach((v, i) => {
  rect({
    id: `bar-${i}`,
    at: [startX + i * (barW + gap), baseY - (v * 22) / 2],
    width: barW,
    height: v * 22,
    radius: 6,
    color: `hsl(${hues[i]}, 70%, 42%)`,
    animate: 'pop',
    animDuration: 0.3 + i * 0.04,
  })
  text(String(v), {
    id: `label-${i}`,
    at: [startX + i * (barW + gap), baseY - v * 22 - 16],
    size: 18, weight: '700', color: '#94a3b8',
    animate: 'fadein', animDuration: 0.2,
  })
})

wait(0.9)

// One pass of bubble sort (animated)
let arr = [...values]
for (let j = 0; j < arr.length - 1; j++) {
  highlight({ element: `bar-${j}`,     color: '#f87171', duration: 0.35 })
  highlight({ element: `bar-${j + 1}`, color: '#f87171', duration: 0.35 })
  wait(0.22)

  if (arr[j] > arr[j + 1]) {
    // Swap bars visually
    const xA = startX + j       * (barW + gap)
    const xB = startX + (j + 1) * (barW + gap)

    move({ element: `bar-${j}`,     to: [xB, baseY - (arr[j]     * 22) / 2], duration: 0.32 })
    move({ element: `bar-${j + 1}`, to: [xA, baseY - (arr[j + 1] * 22) / 2], duration: 0.32 })
    move({ element: `label-${j}`,     to: [xB, baseY - arr[j]     * 22 - 16], duration: 0.32 })
    move({ element: `label-${j + 1}`, to: [xA, baseY - arr[j + 1] * 22 - 16], duration: 0.32 })

    ;[arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]
    wait(0.38)
  }
}

// Light up sorted bar at end of pass
highlight({ element: `bar-${arr.length - 1}`, color: '#4ade80', duration: 99 })
wait(1.8)

fadeout('all')
wait(0.7)

// ── Loop back ────────────────────────────────────────────────────────────────

render('#canvas', { loop: true })
