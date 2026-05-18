import { timeline } from '../src/timeline.js'
import {
  rect, circle, text, connect, wait, layout, line, arrow
} from '../src/index.js'
import {
  server, database, browser, cache,
  container, mobile, user, queue,
  loadbalancer, cdn, gateway, internet,
  dns, vpc, s3, lambda
} from '../diagrams/index.js'

const DIAGRAM_SHAPE_MAP = {
  server, database, browser, cache,
  container, mobile, user, queue,
  loadbalancer, cdn, gateway, internet,
  dns, vpc, s3, lambda
}

const DIAGRAM_SHAPE_NAMES = new Set(Object.keys(DIAGRAM_SHAPE_MAP))

// ── architectureDiagram ───────────────────────────────────────────────────────

export function architectureDiagram({ nodes = [], edges = [], layout: layoutType, animate = false, gap } = {}) {
  for (const node of nodes) {
    const shape = node.shape
    if (shape && DIAGRAM_SHAPE_NAMES.has(shape)) {
      DIAGRAM_SHAPE_MAP[shape]({
        id: node.id,
        label: node.label,
        color: node.color,
        size: node.size,
        status: node.status,
        sublabel: node.sublabel,
      })
    } else {
      rect({
        id: node.id,
        label: node.label,
        color: node.color ?? '#1e3a5f',
        width: node.size ?? 120,
        height: node.size ?? 60,
        radius: 8,
        animate: 'fadein',
      })
    }
  }

  layout({ type: layoutType ?? 'horizontal', elements: nodes.map(n => n.id), gap: gap ?? 180 })

  if (animate) {
    wait(0.1 * nodes.length)
  }

  for (const edge of edges) {
    connect({
      from: edge.from,
      to: edge.to,
      label: edge.label,
      color: edge.color ?? '#555',
      flow: edge.flow ?? false,
      style: edge.style ?? 'straight',
      animate: 'fadein',
    })
  }
}

// ── flowchart ─────────────────────────────────────────────────────────────────

export function flowchart({ nodes = [], edges = [], gap } = {}) {
  const nodeIds = []

  for (const node of nodes) {
    const id = node.id
    nodeIds.push(id)

    switch (node.type) {
      case 'start':
        circle({ id, label: node.label, radius: 28, color: '#10b981', animate: 'pop' })
        break

      case 'end':
        circle({ id, label: node.label, radius: 28, color: '#ef4444', animate: 'pop' })
        break

      case 'decision':
        rect({ id, label: node.label, width: 120, height: 60, color: '#f59e0b', radius: 6, animate: 'pop' })
        break

      case 'io':
        rect({ id, label: node.label, width: 160, height: 60, color: '#8b5cf6', radius: 8, animate: 'pop' })
        break

      case 'action':
      case 'process':
      default:
        rect({ id, label: node.label, width: 160, height: 60, color: '#3b82f6', radius: 8, animate: 'pop' })
        break
    }
  }

  layout({ type: 'vertical', elements: nodeIds, gap: gap ?? 120 })

  for (const edge of edges) {
    connect({
      from: edge.from,
      to: edge.to,
      label: edge.label,
      color: edge.color ?? '#94a3b8',
      style: edge.style ?? 'straight',
      animate: 'fadein',
    })
  }
}

// ── sequenceDiagram ───────────────────────────────────────────────────────────

export function sequenceDiagram({ actors = [], steps = [], gap, startY } = {}) {
  const colGap  = gap ?? 220
  const originY = startY ?? -220
  const totalW  = (actors.length - 1) * colGap
  const startX  = -totalW / 2

  const actorIndex = name => actors.indexOf(name)
  const actorX     = name => startX + actorIndex(name) * colGap

  // Actor boxes
  for (let i = 0; i < actors.length; i++) {
    const x = startX + i * colGap
    rect({
      id: `actor-${actors[i]}`,
      at: [x, originY],
      width: 160,
      height: 50,
      radius: 8,
      color: '#1e3a5f',
      label: actors[i],
      animate: 'fadein',
    })
    text(actors[i], {
      at: [x, originY],
      size: 16,
      weight: '600',
      color: 'white',
      animate: 'fadein',
    })
  }

  // Lifelines
  const lifelineBottom = originY + 25 + steps.length * 80 + 40
  for (let i = 0; i < actors.length; i++) {
    const x = startX + i * colGap
    line({
      from: [x, originY + 25],
      to:   [x, lifelineBottom],
      color: 'rgba(255,255,255,0.15)',
      style: 'dashed',
      animate: 'fadein',
    })
  }

  // Message arrows
  for (let i = 0; i < steps.length; i++) {
    const step  = steps[i]
    const fromX = actorX(step.from)
    const toX   = actorX(step.to)
    const stepY = originY + 60 + i * 80

    wait(0.3)
    arrow({
      id:      `step-${i}`,
      from:    [fromX, stepY],
      to:      [toX,   stepY],
      label:   step.message,
      color:   '#60a5fa',
      animate: 'fadein',
    })
  }

  wait(0.4)
}
