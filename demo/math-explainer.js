import {
  configure,
  wait,
  text,
  latex,
  axes,
  plotFunction,
  plotData,
  fadeout,
  render,
  highlight,
  circle,
  rect,
  line,
  arrow,
  annotate,
} from '../src/index.js'

configure({ width: 1280, height: 720, background: '#0a0a18' })

// ─────────────────────────────────────────────────────────────
// Scene 1: Title
// ─────────────────────────────────────────────────────────────

text('Calculus', {
  at: [0, -40],
  size: 80,
  weight: '800',
  color: '#fff',
  animate: 'slide',
})

text('Derivatives & Integrals', {
  at: [0, 60],
  size: 30,
  color: '#60a5fa',
  animate: 'fadein',
})

await wait(2500)
await fadeout()
await wait(600)

// ─────────────────────────────────────────────────────────────
// Scene 2: What is a derivative?
// ─────────────────────────────────────────────────────────────

text('What is a derivative?', {
  at: [0, -290],
  size: 38,
  weight: '800',
  color: '#fff',
  animate: 'slide',
})

await wait(400)

text('The slope of a curve at any point', {
  at: [0, -230],
  size: 22,
  color: '#64748b',
  animate: 'fadein',
})

await wait(500)

axes({
  id: 'ax1',
  at: [-200, 40],
  x: { from: -3, to: 3, label: 'x', ticks: 1 },
  y: { from: 0, to: 9, label: 'f(x)', ticks: 2 },
  width: 420,
  height: 380,
  animate: 'fadein',
})

plotFunction({
  id: 'curve',
  on: 'ax1',
  fn: x => x * x,
  color: '#3b82f6',
  label: 'f(x) = x²',
  animate: true,
})

await wait(800)

latex("f'(x) = 2x", {
  id: 'deriv',
  at: [280, -80],
  size: 52,
  color: '#f59e0b',
  animate: 'write',
})

text('The derivative of x²', {
  at: [280, -10],
  size: 17,
  color: '#64748b',
  animate: 'fadein',
})

text('is 2x', {
  at: [280, 20],
  size: 17,
  color: '#64748b',
  animate: 'fadein',
})

await wait(1000)

plotFunction({
  id: 'deriv-curve',
  on: 'ax1',
  fn: x => 2 * x,
  color: '#f59e0b',
  label: "f'(x) = 2x",
  animate: true,
})

await wait(1500)
await fadeout()
await wait(600)

// ─────────────────────────────────────────────────────────────
// Scene 3: Tangent line
// ─────────────────────────────────────────────────────────────

text('Tangent Line at x = 1', {
  at: [0, -290],
  size: 38,
  weight: '800',
  color: '#fff',
  animate: 'slide',
})

await wait(400)

axes({
  id: 'ax2',
  at: [0, 40],
  x: { from: -3, to: 3, label: 'x', ticks: 1 },
  y: { from: 0, to: 9, label: 'y', ticks: 2 },
  width: 560,
  height: 420,
  animate: 'fadein',
})

plotFunction({
  on: 'ax2',
  fn: x => x * x,
  color: '#3b82f6',
  animate: true,
})

await wait(500)

// tangent at x=1: y - 1 = 2(x - 1)  =>  y = 2x - 1
plotFunction({
  id: 'tangent',
  on: 'ax2',
  fn: x => 2 * (x - 1) + 1,
  color: '#f59e0b',
  label: 'tangent at x=1',
  animate: true,
})

// Point (1, 1) — axes centered at [0, 40], so canvas position is approximately [0, 40]
circle({
  id: 'pt',
  at: [0, 40],
  radius: 6,
  color: '#f59e0b',
  animate: 'pop',
})

annotate({
  element: 'pt',
  label: '(1, 1)',
  direction: 'top',
  color: '#f59e0b',
})

await wait(500)

text("slope = f'(1) = 2·1 = 2", {
  at: [0, 290],
  size: 20,
  color: '#f59e0b',
  animate: 'fadein',
})

await wait(2000)
await fadeout()
await wait(600)

// ─────────────────────────────────────────────────────────────
// Scene 4: What is an integral?
// ─────────────────────────────────────────────────────────────

text('What is an integral?', {
  at: [0, -290],
  size: 38,
  weight: '800',
  color: '#fff',
  animate: 'slide',
})

await wait(400)

text('The area under a curve', {
  at: [0, -230],
  size: 22,
  color: '#64748b',
  animate: 'fadein',
})

await wait(500)

axes({
  id: 'ax3',
  at: [0, 40],
  x: { from: 0, to: 4, label: 'x', ticks: 1 },
  y: { from: 0, to: 12, label: 'f(x)', ticks: 2 },
  width: 560,
  height: 400,
  animate: 'fadein',
})

plotFunction({
  on: 'ax3',
  fn: x => x * x,
  color: '#3b82f6',
  animate: true,
})

await wait(600)

text('Riemann Sum — approximation with 4 rectangles', {
  at: [0, -230],
  size: 18,
  color: '#64748b',
  animate: 'fadein',
})

// 4 left-Riemann rectangles for x² from 0 to 2 with width 0.5:
// heights at x=0,0.5,1,1.5 → 0, 0.25, 1, 2.25
plotData({
  id: 'riemann',
  on: 'ax3',
  data: [0.25, 1, 2.25, 4],
  type: 'bar',
  color: 'rgba(16,185,129,0.35)',
  animate: true,
})

await wait(800)

latex('\\int_0^2 x^2 \\, dx = \\frac{8}{3} \\approx 2.67', {
  at: [0, 290],
  size: 50,
  color: '#10b981',
  animate: 'write',
})

await wait(2000)
await fadeout()
await wait(600)

// ─────────────────────────────────────────────────────────────
// Scene 5: Fundamental Theorem of Calculus
// ─────────────────────────────────────────────────────────────

text('The Fundamental Theorem of Calculus', {
  at: [0, -290],
  size: 32,
  weight: '800',
  color: '#fff',
  animate: 'slide',
})

await wait(600)

latex('\\frac{d}{dx} \\int_a^x f(t)\\,dt = f(x)', {
  at: [0, -80],
  size: 70,
  color: '#60a5fa',
  animate: 'write',
})

await wait(1500)

text('Differentiation and integration are inverse operations', {
  at: [0, 60],
  size: 22,
  color: '#64748b',
  animate: 'fadein',
})

await wait(1000)

text('∫ dx', {
  id: 'int-sym',
  at: [-250, 160],
  size: 52,
  color: '#10b981',
  animate: 'pop',
})

text('d/dx', {
  id: 'dif-sym',
  at: [250, 160],
  size: 52,
  color: '#f59e0b',
  animate: 'pop',
})

line({
  from: [-160, 160],
  to: [160, 160],
  color: 'rgba(255,255,255,0.3)',
  animate: 'fadein',
})

arrow({
  from: [-100, 140],
  to: [100, 140],
  label: 'derivative',
  color: '#f59e0b',
  animate: 'fadein',
})

arrow({
  from: [100, 180],
  to: [-100, 180],
  label: 'integral',
  color: '#10b981',
  animate: 'fadein',
})

await wait(2500)
await fadeout()
await wait(800)

// ─────────────────────────────────────────────────────────────
// Render
// ─────────────────────────────────────────────────────────────

render('#canvas', { loop: true })
