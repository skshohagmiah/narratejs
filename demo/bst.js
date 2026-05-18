import {
  configure, wait, circle, text, line,
  fadeout, highlight, render,
} from '../src/index.js'

// ── Setup ─────────────────────────────────────────────────────────────────────

configure({ width: 1280, height: 720, background: '#0a0a18' })

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 1 · Title
// ═══════════════════════════════════════════════════════════════════════════════

text('Binary Search Tree', {
  id: 'title', at: [0, -40], size: 84, weight: '800', color: '#f1f5f9',
  animate: 'slide', animDuration: 0.6,
})
wait(0.4)
text('Insert  ·  Search  ·  Traverse', {
  id: 'subtitle', at: [0, 52], size: 26, color: '#475569',
  animate: 'fadein', animDuration: 0.7,
})
wait(2.2)
fadeout('all')
wait(0.6)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 2 · Build the BST — insert [8, 4, 12, 2, 6, 10, 14] one by one
// ═══════════════════════════════════════════════════════════════════════════════

// Tree node positions (canvas center = [0,0])
const NODE = {
  8:  { at: [0,    -240], level: 0 },
  4:  { at: [-220, -130], level: 1 },
  12: { at: [ 220, -130], level: 1 },
  2:  { at: [-330,  -20], level: 2 },
  6:  { at: [-110,  -20], level: 2 },
  10: { at: [ 110,  -20], level: 2 },
  14: { at: [ 330,  -20], level: 2 },
}

// Level colors
const LEVEL_COLOR = ['#3b82f6', '#8b5cf6', '#10b981']

// Parent map for drawing edges
const PARENT = { 4: 8, 12: 8, 2: 4, 6: 4, 10: 12, 14: 12 }

// Insert "Inserting: N" label
text('Building the tree…', {
  id: 'insert-label',
  at: [0, -310],
  size: 22, color: '#64748b',
  animate: 'fadein', animDuration: 0.3,
})
wait(0.4)

const insertOrder = [8, 4, 12, 2, 6, 10, 14]

for (const val of insertOrder) {
  const { at, level } = NODE[val]
  const col = LEVEL_COLOR[level]

  // Show "Inserting: N" callout
  fadeout('insert-label')
  wait(0.05)
  text(`Inserting:  ${val}`, {
    id: 'insert-label',
    at: [0, -310],
    size: 22, weight: '700', color: '#f59e0b',
    animate: 'fadein', animDuration: 0.2,
  })

  // Draw the circle node
  circle({
    id: `node-${val}`,
    at,
    radius: 36,
    color: col,
    animate: 'pop', animDuration: 0.35,
  })
  wait(0.1)

  // Value label centred in the circle
  text(String(val), {
    id: `nlbl-${val}`,
    at,
    size: 22, weight: '700', color: '#ffffff',
    animate: 'fadein', animDuration: 0.25,
  })

  // Draw edge from parent after node appears
  if (PARENT[val] !== undefined) {
    const pAt = NODE[PARENT[val]].at
    const cAt = at
    // Offset endpoints so the line starts/ends at the circle border (r=36)
    const dx = cAt[0] - pAt[0]
    const dy = cAt[1] - pAt[1]
    const dist = Math.hypot(dx, dy)
    const r = 36
    const fromX = pAt[0] + (dx / dist) * r
    const fromY = pAt[1] + (dy / dist) * r
    const toX   = cAt[0] - (dx / dist) * r
    const toY   = cAt[1] - (dy / dist) * r

    line({
      id: `edge-${PARENT[val]}-${val}`,
      from: [fromX, fromY],
      to:   [toX,   toY],
      color: 'rgba(148,163,184,0.5)',
      width: 2,
      animate: 'draw', animDuration: 0.3,
    })
  }

  wait(0.55)
}

// Remove "Inserting" label
fadeout('insert-label')
wait(0.15)

// Show tree title
text('BST — 7 nodes inserted', {
  id: 'tree-title',
  at: [0, -310],
  size: 20, color: '#64748b',
  animate: 'fadein', animDuration: 0.4,
})
wait(1.2)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 3 · Search for value 6
// ═══════════════════════════════════════════════════════════════════════════════

fadeout('tree-title')
wait(0.1)

text('Searching for:  6', {
  id: 'search-label',
  at: [0, 250],
  size: 28, weight: '700', color: '#fbbf24',
  animate: 'fadein', animDuration: 0.5,
})
wait(0.6)

// Step 1 — root node 8:  8 > 6, go left
highlight({ element: 'node-8', color: '#fbbf24', duration: 0.55 })
wait(0.25)
text('8 > 6  →  go left', {
  id: 'ann-8',
  at: [130, -240],
  size: 18, weight: '600', color: '#fbbf24',
  animate: 'fadein', animDuration: 0.25,
})
wait(0.9)
fadeout('ann-8')
wait(0.2)

// Step 2 — node 4:  4 < 6, go right
highlight({ element: 'node-4', color: '#fbbf24', duration: 0.55 })
wait(0.25)
text('4 < 6  →  go right', {
  id: 'ann-4',
  at: [-380, -130],
  size: 18, weight: '600', color: '#fbbf24',
  animate: 'fadein', animDuration: 0.25,
})
wait(0.9)
fadeout('ann-4')
wait(0.2)

// Step 3 — node 6:  found!
highlight({ element: 'node-6', color: '#4ade80', duration: 99 })
wait(0.25)
text('6 = 6  →  Found!', {
  id: 'ann-6',
  at: [-110, 50],
  size: 18, weight: '600', color: '#4ade80',
  animate: 'fadein', animDuration: 0.25,
})
wait(1.1)
fadeout('ann-6')
wait(0.3)

// Show search path summary
text('Path:  root(8)  →  left(4)  →  right(6)  ✓', {
  id: 'path-summary',
  at: [0, 250],
  size: 20, color: '#94a3b8',
  animate: 'fadein', animDuration: 0.4,
})
wait(1.8)
fadeout('search-label')
fadeout('path-summary')
wait(0.6)

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 4 · In-order traversal  (Left → Root → Right  =  sorted output)
// ═══════════════════════════════════════════════════════════════════════════════

text('In-order traversal:  Left → Root → Right', {
  id: 'traversal-title',
  at: [0, -310],
  size: 22, weight: '700', color: '#94a3b8',
  animate: 'fadein', animDuration: 0.5,
})
wait(0.6)

// In-order order for this BST: 2, 4, 6, 8, 10, 12, 14
const inOrder = [2, 4, 6, 8, 10, 12, 14]

for (let i = 0; i < inOrder.length; i++) {
  const val = inOrder[i]
  highlight({ element: `node-${val}`, color: '#f59e0b', duration: 0.38 })
  wait(0.45)
}

wait(0.4)

// Reveal sorted output row at the bottom
text('Sorted:   2   4   6   8   10   12   14', {
  id: 'sorted-output',
  at: [0, 250],
  size: 30, weight: '700', color: '#4ade80',
  animate: 'fadein', animDuration: 0.6,
})
wait(0.3)
text('In-order traversal always yields a sorted sequence', {
  id: 'sorted-note',
  at: [0, 300],
  size: 16, color: '#475569',
  animate: 'fadein', animDuration: 0.5,
})

wait(2.0)
fadeout('all')
wait(0.8)

// ─────────────────────────────────────────────────────────────────────────────

render('#canvas', { loop: true })
