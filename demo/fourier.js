import {
  configure, wait, text, latex, axes, plotFunction,
  fadeout, render, show, hide,
} from '../src/index.js'

configure({ width: 1280, height: 720, background: '#0a0a18' })

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 1 · Title
// ═══════════════════════════════════════════════════════════════════════════════

text('Fourier Series', {
  id: 'title', at: [0, -60], size: 72, weight: '800', color: '#fff', animate: 'slide',
})
wait(0.3)
text('Decomposing waves into sine harmonics', {
  id: 'sub', at: [0, 30], size: 26, color: '#94a3b8', animate: 'fadein',
})
wait(2.5)
fadeout('all')
wait(0.5)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 2 · Formula
// ═══════════════════════════════════════════════════════════════════════════════

latex('f(x) = \\sum_{n=1}^{N} \\frac{4}{(2n-1)\\pi} \\sin((2n-1)x)', {
  id: 'formula', at: [0, -120], size: 60, color: 'white', animate: 'write',
})
wait(1.5)
text('Add sine waves of odd frequencies: 1, 3, 5, 7…', {
  id: 'explainer', at: [0, 60], size: 24, color: '#94a3b8', animate: 'fadein',
})
wait(1.5)
fadeout('all')
wait(0.5)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 3 · Build the square wave harmonic by harmonic
// ═══════════════════════════════════════════════════════════════════════════════

axes({
  id: 'ax', at: [0, 40],
  x: { from: 0, to: 6.28, label: 'x', ticks: 1 },
  y: { from: -1.5, to: 1.5, label: 'f(x)', ticks: 0.5 },
  width: 800, height: 400,
  animate: 'fadein',
})
wait(0.6)

// Add harmonics one by one: n = 1, 3, 5, 7, 9, 11
const harmonics = [1, 3, 5, 7, 9, 11]
harmonics.forEach((n) => {
  text(`Adding harmonic n = ${n}`, {
    id: 'hn', at: [0, -285], size: 20, color: '#60a5fa', animate: 'fadein',
  })
  plotFunction({
    id: `p${n}`, on: 'ax',
    fn: x => Math.sin(n * x) / n,
    color: `hsl(${n * 18},70%,60%)`,
    label: `n=${n}`,
    animate: true,
  })
  wait(1.2)
  fadeout('hn')
})

text('N = 6 harmonics', {
  id: 'harmcount', at: [0, -285], size: 20, color: '#4ade80', animate: 'fadein',
})
wait(1)

// Show the full square-wave approximation (sum of all harmonics)
plotFunction({
  id: 'sum', on: 'ax',
  fn: x => {
    let s = 0
    for (let n = 1; n <= 12; n += 2) s += Math.sin(n * x) / n
    return s * (4 / Math.PI)
  },
  color: '#fff',
  label: 'Sum',
  animate: true,
})
wait(1.5)

fadeout('all')
wait(0.8)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 4 · Convergence — overlay N = 1, 5, 11, 21
// ═══════════════════════════════════════════════════════════════════════════════

text('The more harmonics, the closer to a square wave', {
  id: 'converge', at: [0, -285], size: 24, color: '#e2e8f0', animate: 'fadein',
})
wait(1.5)

axes({
  id: 'ax2', at: [0, 40],
  x: { from: 0, to: 6.28, label: 'x', ticks: 1 },
  y: { from: -1.5, to: 1.5, label: 'f(x)', ticks: 0.5 },
  width: 800, height: 400,
  animate: 'fadein',
})
wait(0.6)

// N = 1 (just the fundamental)
plotFunction({
  id: 'c1', on: 'ax2',
  fn: x => (4 / Math.PI) * Math.sin(x),
  color: '#f87171',
  label: 'N=1',
  animate: true,
})
wait(0.6)

// N = 5 (5 odd harmonics: 1,3,5,7,9)
plotFunction({
  id: 'c5', on: 'ax2',
  fn: x => {
    let s = 0
    for (let n = 1; n <= 10; n += 2) s += Math.sin(n * x) / n
    return s * (4 / Math.PI)
  },
  color: '#fbbf24',
  label: 'N=5',
  animate: true,
})
wait(0.6)

// N = 11 (11 odd harmonics: 1,3,...,21)
plotFunction({
  id: 'c11', on: 'ax2',
  fn: x => {
    let s = 0
    for (let n = 1; n <= 22; n += 2) s += Math.sin(n * x) / n
    return s * (4 / Math.PI)
  },
  color: '#4ade80',
  label: 'N=11',
  animate: true,
})
wait(0.6)

// N = 21 (21 odd harmonics: 1,3,...,41)
plotFunction({
  id: 'c21', on: 'ax2',
  fn: x => {
    let s = 0
    for (let n = 1; n <= 42; n += 2) s += Math.sin(n * x) / n
    return s * (4 / Math.PI)
  },
  color: '#60a5fa',
  label: 'N=21',
  animate: true,
})
wait(2)

fadeout('all')
wait(0.8)

// ─────────────────────────────────────────────────────────────────────────────
render('#canvas', { loop: true })
