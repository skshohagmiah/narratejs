import {
  configure, wait, rect, text, code,
  fadeout, highlight, move, render,
} from '../src/index.js'

// ── Setup ─────────────────────────────────────────────────────────────────────

configure({ width: 1280, height: 720, background: '#0a0a18' })

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 1 · Title
// ═══════════════════════════════════════════════════════════════════════════════

text('Bubble Sort', {
  id: 'title', at: [0, -40], size: 88, weight: '800', color: '#f1f5f9',
  animate: 'slide', animDuration: 0.6,
})
wait(0.4)
text('O(n²)  —  comparing adjacent pairs, bubbling the max up each pass', {
  id: 'subtitle', at: [0, 52], size: 22, color: '#475569',
  animate: 'fadein', animDuration: 0.7,
})
wait(2.5)
fadeout('all')
wait(0.6)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 2 · Draw the unsorted array
// ═══════════════════════════════════════════════════════════════════════════════

const values  = [5, 3, 8, 1, 9, 2, 7, 4, 6]
const n       = values.length
const barW    = 80
const spacing = 110
const totalW  = (n - 1) * spacing
const startX  = -totalW / 2
const baseY   = 60          // center of bar area; bars grow upward

// Track current x-positions so swap logic stays correct
const xPos = values.map((_, i) => startX + i * spacing)

// Draw bars with staggered pop animation
for (let i = 0; i < n; i++) {
  const v = values[i]
  const barH = v * 38
  const hue  = 200 + i * 20
  rect({
    id: `bar-${i}`,
    at: [xPos[i], baseY - barH / 2],
    width: barW, height: barH, radius: 6,
    color: `hsl(${hue}, 60%, 42%)`,
    animate: 'pop', animDuration: 0.25 + i * 0.04,
  })
  text(String(v), {
    id: `lbl-${i}`,
    at: [xPos[i], baseY - barH - 22],
    size: 22, weight: '700', color: '#94a3b8',
    animate: 'fadein', animDuration: 0.3 + i * 0.04,
  })
}

text('Pass 1', {
  id: 'pass-label',
  at: [-560, -270],
  size: 26, weight: '700', color: '#64748b',
  animate: 'fadein', animDuration: 0.4,
})
text('Unsorted array', {
  id: 'array-label',
  at: [0, -280],
  size: 18, color: '#334155',
  animate: 'fadein', animDuration: 0.5,
})

wait(1.2)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 3 · Full bubble sort with animations
// ═══════════════════════════════════════════════════════════════════════════════

// Fade out the "Unsorted array" header label, keep pass-label
fadeout('array-label')
wait(0.2)

let arr = [...values]

for (let pass = 0; pass < n - 1; pass++) {
  // Update pass label (draw new one, fade old)
  if (pass > 0) {
    fadeout('pass-label')
    wait(0.05)
    text(`Pass ${pass + 1}`, {
      id: 'pass-label',
      at: [-560, -270],
      size: 26, weight: '700', color: '#64748b',
      animate: 'fadein', animDuration: 0.25,
    })
  }

  for (let j = 0; j < n - pass - 1; j++) {
    // Highlight the two bars being compared
    highlight({ element: `bar-${j}`,     color: '#f87171', duration: 0.28 })
    highlight({ element: `bar-${j + 1}`, color: '#f87171', duration: 0.28 })
    wait(0.2)

    if (arr[j] > arr[j + 1]) {
      // Swap positions — move bars and their labels together
      const xA = xPos[j]
      const xB = xPos[j + 1]
      const vA = arr[j]
      const vB = arr[j + 1]

      move({ element: `bar-${j}`,     to: [xB, baseY - (vA * 38) / 2], duration: 0.32 })
      move({ element: `bar-${j + 1}`, to: [xA, baseY - (vB * 38) / 2], duration: 0.32 })
      move({ element: `lbl-${j}`,     to: [xB, baseY - vA * 38 - 22],  duration: 0.32 })
      move({ element: `lbl-${j + 1}`, to: [xA, baseY - vB * 38 - 22],  duration: 0.32 });

      // Update logical positions array
      [xPos[j], xPos[j + 1]] = [xPos[j + 1], xPos[j]];
      [arr[j],  arr[j + 1]]  = [arr[j + 1],  arr[j]]

      wait(0.35)
    }

    // Un-highlight both bars back to their index-based colors
    highlight({ element: `bar-${j}`,     color: `hsl(${200 + j * 20}, 55%, 38%)`,         duration: 0.18 })
    highlight({ element: `bar-${j + 1}`, color: `hsl(${200 + (j + 1) * 20}, 55%, 38%)`,   duration: 0.18 })
    wait(0.12)
  }

  // The element that bubbled to the end of this pass is now sorted — color it green
  highlight({ element: `bar-${n - 1 - pass}`, color: '#4ade80', duration: 99 })
  wait(0.25)
}

// After all passes the first element is also sorted — highlight it green
highlight({ element: 'bar-0', color: '#4ade80', duration: 99 })
wait(0.3)

// "Sorted!" celebration text
text('Sorted!', {
  id: 'sorted-label',
  at: [0, -290],
  size: 56, weight: '800', color: '#4ade80',
  animate: 'slide', animDuration: 0.5,
})
wait(1.8)
fadeout('all')
wait(0.8)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 4 · Code walkthrough
// ═══════════════════════════════════════════════════════════════════════════════

text('The algorithm — in plain JavaScript', {
  id: 'code-title',
  at: [0, -295],
  size: 26, weight: '700', color: '#94a3b8',
  animate: 'fadein', animDuration: 0.5,
})
wait(0.3)

code(
`function bubbleSort(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]
      }
    }
  }
  return arr
}`, {
  id: 'code-block',
  at: [0, 30],
  language: 'javascript',
  theme: 'one-dark',
  size: 20,
  highlight: [3, 4, 5],
  animate: 'type',
  animDuration: 0.5,
})

wait(5)
fadeout('all')
wait(0.8)

// ─────────────────────────────────────────────────────────────────────────────

render('#canvas', { loop: true })
