// ─── helpers ────────────────────────────────────────────────────────────────

function arrowHead(ctx, tx, ty, angle, size = 10) {
  ctx.beginPath()
  ctx.moveTo(tx, ty)
  ctx.lineTo(tx - size * Math.cos(angle - 0.38), ty - size * Math.sin(angle - 0.38))
  ctx.lineTo(tx - size * Math.cos(angle + 0.38), ty - size * Math.sin(angle + 0.38))
  ctx.closePath()
  ctx.fill()
}

function applyTranslation(ctx, el) {
  ctx.translate(el.x ?? 0, el.y ?? 0)
}

// ─── drawAxes ────────────────────────────────────────────────────────────────

export function drawAxes(ctx, el, cfg) {
  ctx.save()
  applyTranslation(ctx, el)

  const p = el.props ?? {}

  const xAxis = p.x ?? {}
  const yAxis = p.y ?? {}

  const domainX = { from: xAxis.from ?? -5, to: xAxis.to ?? 5 }
  const domainY = { from: yAxis.from ?? -5, to: yAxis.to ?? 5 }

  const w = p.width ?? 480
  const h = p.height ?? 360

  const color      = p.color      ?? '#555'
  const gridColor  = p.gridColor  ?? 'rgba(255,255,255,0.05)'
  const tickColor  = p.tickColor  ?? 'rgba(255,255,255,0.3)'
  const labelColor = p.labelColor ?? 'rgba(255,255,255,0.7)'
  const showArrows = p.showArrows !== false

  const tickIntervalX = xAxis.ticks ?? 1
  const tickIntervalY = yAxis.ticks ?? 1

  // store on el for use by plot functions
  el._axisW  = w
  el._axisH  = h
  el._domainX = domainX
  el._domainY = domainY

  el._toCanvasX = (dataX) =>
    (dataX - domainX.from) / (domainX.to - domainX.from) * w - w / 2

  el._toCanvasY = (dataY) =>
    -(dataY - domainY.from) / (domainY.to - domainY.from) * h + h / 2

  const toX = el._toCanvasX
  const toY = el._toCanvasY

  const halfW = w / 2
  const halfH = h / 2

  // ── 1. grid lines ────────────────────────────────────────────────────────

  if (xAxis.grid !== false) {
    ctx.strokeStyle = gridColor
    ctx.lineWidth = 1

    // vertical grid lines at x ticks
    let gx = Math.ceil(domainX.from / tickIntervalX) * tickIntervalX
    while (gx <= domainX.to) {
      const cx = toX(gx)
      ctx.beginPath()
      ctx.moveTo(cx, -halfH)
      ctx.lineTo(cx,  halfH)
      ctx.stroke()
      gx += tickIntervalX
    }
  }

  if (yAxis.grid !== false) {
    ctx.strokeStyle = gridColor
    ctx.lineWidth = 1

    // horizontal grid lines at y ticks
    let gy = Math.ceil(domainY.from / tickIntervalY) * tickIntervalY
    while (gy <= domainY.to) {
      const cy = toY(gy)
      ctx.beginPath()
      ctx.moveTo(-halfW, cy)
      ctx.lineTo( halfW, cy)
      ctx.stroke()
      gy += tickIntervalY
    }
  }

  // ── 2 & 3. axis lines ────────────────────────────────────────────────────

  const y0 = toY(0)  // canvas y for data y=0
  const x0 = toX(0)  // canvas x for data x=0

  ctx.strokeStyle = color
  ctx.lineWidth = 1.5
  ctx.setLineDash([])

  // X axis
  ctx.beginPath()
  ctx.moveTo(-halfW, y0)
  ctx.lineTo( halfW, y0)
  ctx.stroke()

  // Y axis
  ctx.beginPath()
  ctx.moveTo(x0, -halfH)
  ctx.lineTo(x0,  halfH)
  ctx.stroke()

  // ── 4. tick marks + labels ───────────────────────────────────────────────

  ctx.fillStyle   = labelColor
  ctx.strokeStyle = tickColor
  ctx.lineWidth   = 1
  ctx.font        = '11px sans-serif'
  ctx.textBaseline = 'middle'

  const tickLen = 4

  // X axis ticks
  ctx.textAlign = 'center'
  let tx = Math.ceil(domainX.from / tickIntervalX) * tickIntervalX
  while (tx <= domainX.to) {
    const cx = toX(tx)
    ctx.strokeStyle = tickColor
    ctx.beginPath()
    ctx.moveTo(cx, y0 - tickLen)
    ctx.lineTo(cx, y0 + tickLen)
    ctx.stroke()
    if (tx !== 0) {
      ctx.fillStyle = labelColor
      ctx.fillText(formatTick(tx), cx, y0 + tickLen + 9)
    }
    tx += tickIntervalX
  }

  // Y axis ticks
  ctx.textAlign = 'right'
  let ty = Math.ceil(domainY.from / tickIntervalY) * tickIntervalY
  while (ty <= domainY.to) {
    const cy = toY(ty)
    ctx.strokeStyle = tickColor
    ctx.beginPath()
    ctx.moveTo(x0 - tickLen, cy)
    ctx.lineTo(x0 + tickLen, cy)
    ctx.stroke()
    if (ty !== 0) {
      ctx.fillStyle = labelColor
      ctx.fillText(formatTick(ty), x0 - tickLen - 4, cy)
    }
    ty += tickIntervalY
  }

  // ── 5. arrowheads ────────────────────────────────────────────────────────

  if (showArrows) {
    ctx.fillStyle = color

    // positive X
    arrowHead(ctx, halfW, y0, 0, 10)
    // positive Y
    arrowHead(ctx, x0, -halfH, -Math.PI / 2, 10)
  }

  // ── 6. axis labels ───────────────────────────────────────────────────────

  ctx.fillStyle = labelColor
  ctx.font = '13px sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'

  const xLabel = xAxis.label ?? 'x'
  const yLabel = yAxis.label ?? 'y'

  // x label at right end
  ctx.fillText(xLabel, halfW + 8, y0)

  // y label at top
  ctx.textAlign = 'center'
  ctx.textBaseline = 'bottom'
  ctx.fillText(yLabel, x0, -halfH - 6)

  ctx.restore()
}

function formatTick(v) {
  if (Number.isInteger(v)) return String(v)
  return parseFloat(v.toFixed(4)).toString()
}

// ─── drawPlot ────────────────────────────────────────────────────────────────

export function drawPlot(ctx, el, cfg, elements) {
  ctx.save()
  applyTranslation(ctx, el)

  const p = el.props ?? {}

  const ax = elements.get(p.on)
  if (!ax) { ctx.restore(); return }

  const toX = ax._toCanvasX
  const toY = ax._toCanvasY

  if (!toX || !toY) { ctx.restore(); return }

  const fn       = p.fn
  const color    = p.color   ?? '#3b82f6'
  const lineW    = p.width   ?? 2
  const samples  = p.samples ?? 200
  const dashed   = p.dashed  ?? false

  const domainFrom = p.domain?.from ?? ax._domainX.from
  const domainTo   = p.domain?.to   ?? ax._domainX.to

  const progress = el.plotProgress ?? 1
  const totalSamples = Math.max(2, Math.round(samples))
  const drawCount    = Math.max(2, Math.round(totalSamples * progress))

  ctx.strokeStyle = color
  ctx.lineWidth   = lineW
  ctx.setLineDash(dashed ? [8, 4] : [])
  ctx.beginPath()

  let started = false

  for (let i = 0; i < drawCount; i++) {
    const t  = i / (totalSamples - 1)
    const dx = domainFrom + t * (domainTo - domainFrom)
    const dy = fn(dx)

    if (!isFinite(dy) || isNaN(dy)) {
      started = false
      continue
    }

    const cx = toX(dx)
    const cy = toY(dy)

    if (!started) {
      ctx.moveTo(cx, cy)
      started = true
    } else {
      ctx.lineTo(cx, cy)
    }
  }

  ctx.stroke()
  ctx.setLineDash([])

  // legend label
  if (p.label) {
    drawLegend(ctx, ax, p.label, color, lineW)
  }

  ctx.restore()
}

// ─── drawPlotData ────────────────────────────────────────────────────────────

export function drawPlotData(ctx, el, cfg, elements) {
  ctx.save()
  applyTranslation(ctx, el)

  const p = el.props ?? {}

  const ax = elements.get(p.on)
  if (!ax) { ctx.restore(); return }

  const toX = ax._toCanvasX
  const toY = ax._toCanvasY

  if (!toX || !toY) { ctx.restore(); return }

  const data     = p.data ?? []
  const type     = p.type  ?? 'bar'
  const color    = p.color ?? '#10b981'
  const barFrac  = p.barWidth ?? 0.8

  if (data.length === 0) { ctx.restore(); return }

  const progress = el.plotProgress ?? 1
  const n = data.length

  const domainFrom = ax._domainX.from
  const domainTo   = ax._domainX.to

  // evenly distribute data across domain
  const points = data.map((v, i) => {
    const dx = domainFrom + (i / (n - 1 || 1)) * (domainTo - domainFrom)
    return { dx, v, cx: toX(dx), cy: toY(v) }
  })

  const y0  = toY(0) // baseline
  const slotW = n > 1 ? Math.abs(toX(domainFrom + (domainTo - domainFrom) / (n - 1)) - toX(domainFrom)) : ax._axisW

  ctx.fillStyle   = color
  ctx.strokeStyle = color

  if (type === 'bar') {
    const bw = slotW * barFrac
    for (let i = 0; i < n; i++) {
      const { cx, v } = points[i]
      const fullH = y0 - toY(v)
      const drawH = fullH * progress
      ctx.fillRect(cx - bw / 2, y0 - drawH, bw, drawH)
    }

  } else if (type === 'scatter') {
    const drawCount = Math.round(n * progress)
    for (let i = 0; i < drawCount; i++) {
      const { cx, cy } = points[i]
      ctx.beginPath()
      ctx.arc(cx, cy, 4, 0, Math.PI * 2)
      ctx.fill()
    }

  } else if (type === 'line') {
    const drawCount = Math.max(2, Math.round(n * progress))
    ctx.lineWidth = p.width ?? 2
    ctx.setLineDash(p.dashed ? [8, 4] : [])
    ctx.beginPath()
    ctx.moveTo(points[0].cx, points[0].cy)
    for (let i = 1; i < drawCount; i++) {
      ctx.lineTo(points[i].cx, points[i].cy)
    }
    ctx.stroke()
    ctx.setLineDash([])

  } else if (type === 'area') {
    const drawCount = Math.max(2, Math.round(n * progress))
    ctx.lineWidth = p.width ?? 2
    ctx.globalAlpha = (ctx.globalAlpha ?? 1) * 0.4
    ctx.beginPath()
    ctx.moveTo(points[0].cx, y0)
    ctx.lineTo(points[0].cx, points[0].cy)
    for (let i = 1; i < drawCount; i++) {
      ctx.lineTo(points[i].cx, points[i].cy)
    }
    ctx.lineTo(points[drawCount - 1].cx, y0)
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = (ctx.globalAlpha ?? 1) / 0.4
    ctx.globalAlpha = Math.min(1, ctx.globalAlpha)

    // line on top
    ctx.globalAlpha = 1
    ctx.lineWidth = p.width ?? 2
    ctx.beginPath()
    ctx.moveTo(points[0].cx, points[0].cy)
    for (let i = 1; i < drawCount; i++) {
      ctx.lineTo(points[i].cx, points[i].cy)
    }
    ctx.stroke()
  }

  if (p.label) {
    drawLegend(ctx, ax, p.label, color, 2)
  }

  ctx.restore()
}

// ─── drawNumberLine ──────────────────────────────────────────────────────────

export function drawNumberLine(ctx, el, cfg) {
  ctx.save()
  applyTranslation(ctx, el)

  const p = el.props ?? {}

  const from   = p.from  ?? -5
  const to     = p.to    ?? 5
  const length = p.length ?? 600
  const tickInterval   = p.ticks  ?? 1
  const highlight      = p.highlight ?? []
  const highlightColor = p.highlightColor ?? '#f59e0b'
  const showLabels     = p.labels !== false
  const showArrows     = p.arrows !== false

  const halfL = length / 2

  // drawProgress: animate line left to right (0..1)
  const drawProgress = el.drawProgress ?? 1
  const lineEnd = -halfL + length * drawProgress

  ctx.strokeStyle = '#888'
  ctx.lineWidth   = 2
  ctx.setLineDash([])

  // main line
  ctx.beginPath()
  ctx.moveTo(-halfL, 0)
  ctx.lineTo(lineEnd, 0)
  ctx.stroke()

  // arrowheads
  if (showArrows && drawProgress >= 1) {
    ctx.fillStyle = '#888'
    arrowHead(ctx,  halfL, 0,  0,    10)
    arrowHead(ctx, -halfL, 0, Math.PI, 10)
  }

  // tick marks
  const range = to - from
  const toCanvas = (v) => ((v - from) / range) * length - halfL

  ctx.strokeStyle = 'rgba(255,255,255,0.4)'
  ctx.lineWidth   = 1
  ctx.fillStyle   = 'rgba(255,255,255,0.7)'
  ctx.font        = '11px sans-serif'
  ctx.textAlign   = 'center'
  ctx.textBaseline = 'top'

  const tickLen = 5

  let tv = Math.ceil(from / tickInterval) * tickInterval
  while (tv <= to) {
    const cx = toCanvas(tv)
    if (cx <= lineEnd) {
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'
      ctx.beginPath()
      ctx.moveTo(cx, -tickLen)
      ctx.lineTo(cx,  tickLen)
      ctx.stroke()

      if (showLabels) {
        ctx.fillStyle = 'rgba(255,255,255,0.7)'
        ctx.fillText(formatTick(tv), cx, tickLen + 3)
      }
    }
    tv += tickInterval
  }

  // highlighted values
  for (const val of highlight) {
    const cx = toCanvas(val)
    if (cx > lineEnd) continue
    ctx.fillStyle = highlightColor
    ctx.beginPath()
    ctx.arc(cx, 0, 6, 0, Math.PI * 2)
    ctx.fill()

    if (showLabels) {
      ctx.fillStyle = highlightColor
      ctx.font = 'bold 12px sans-serif'
      ctx.fillText(formatTick(val), cx, tickLen + 3)
      ctx.font = '11px sans-serif'
    }
  }

  ctx.restore()
}

// ─── drawMathGrid ────────────────────────────────────────────────────────────

export function drawMathGrid(ctx, el, cfg) {
  ctx.save()
  applyTranslation(ctx, el)

  const p = el.props ?? {}

  const w        = p.width    ?? 600
  const h        = p.height   ?? 400
  const cellSize = p.cellSize ?? 40
  const color    = p.color    ?? 'rgba(255,255,255,0.08)'
  const subgrid  = p.subgrid  ?? false

  const halfW = w / 2
  const halfH = h / 2

  function drawGridLines(size, strokeColor) {
    ctx.strokeStyle = strokeColor
    ctx.lineWidth   = 1

    // vertical lines
    let x = Math.ceil(-halfW / size) * size
    while (x <= halfW) {
      ctx.beginPath()
      ctx.moveTo(x, -halfH)
      ctx.lineTo(x,  halfH)
      ctx.stroke()
      x += size
    }

    // horizontal lines
    let y = Math.ceil(-halfH / size) * size
    while (y <= halfH) {
      ctx.beginPath()
      ctx.moveTo(-halfW, y)
      ctx.lineTo( halfW, y)
      ctx.stroke()
      y += size
    }
  }

  if (subgrid) {
    drawGridLines(cellSize / 4, 'rgba(255,255,255,0.03)')
  }

  drawGridLines(cellSize, color)

  ctx.restore()
}

// ─── drawVectorField ─────────────────────────────────────────────────────────

export function drawVectorField(ctx, el, cfg) {
  ctx.save()
  applyTranslation(ctx, el)

  const p = el.props ?? {}

  const w          = p.width      ?? 400
  const h          = p.height     ?? 400
  const fn         = p.fn
  const resolution = p.resolution ?? 12
  const color      = p.color      ?? '#3b82f6'
  const scale      = p.scale      ?? 1
  const normalize  = p.normalize  !== false

  if (!fn) { ctx.restore(); return }

  const halfW = w / 2
  const halfH = h / 2

  const cellW = w / resolution
  const cellH = h / resolution

  // max arrow length: a fraction of cell size
  const maxArrowLen = Math.min(cellW, cellH) * 0.45 * scale

  // collect all vectors first to find max magnitude (for scaling)
  const vectors = []
  let maxMag = 0

  for (let col = 0; col < resolution; col++) {
    for (let row = 0; row < resolution; row++) {
      const cx = -halfW + (col + 0.5) * cellW
      const cy = -halfH + (row + 0.5) * cellH

      // map canvas coords to data coords (-1..1 range or whatever the field uses)
      const dataX =  cx / halfW
      const dataY = -cy / halfH

      const [dx, dy] = fn(dataX, dataY)
      const mag = Math.hypot(dx, dy)
      if (mag > maxMag) maxMag = mag
      vectors.push({ cx, cy, dx, dy, mag })
    }
  }

  for (const { cx, cy, dx, dy, mag } of vectors) {
    if (mag === 0) continue

    let len
    if (normalize) {
      len = maxArrowLen
    } else {
      len = (maxMag > 0 ? mag / maxMag : 0) * maxArrowLen
    }

    const angle = Math.atan2(-dy, dx) // canvas y is flipped

    const tipX = cx + Math.cos(angle) * len
    const tipY = cy + Math.sin(angle) * len

    // color by magnitude using hsl if color is a string (default)
    if (typeof color === 'function') {
      ctx.strokeStyle = color(mag)
      ctx.fillStyle   = color(mag)
    } else {
      // default: shade by magnitude
      const t = maxMag > 0 ? mag / maxMag : 1
      const hue = 220 + t * 60 // blue → cyan/green
      ctx.strokeStyle = `hsl(${hue}, 80%, ${40 + t * 30}%)`
      ctx.fillStyle   = `hsl(${hue}, 80%, ${40 + t * 30}%)`
    }

    ctx.lineWidth = 1.2
    ctx.setLineDash([])

    // shaft
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(tipX, tipY)
    ctx.stroke()

    // arrowhead
    arrowHead(ctx, tipX, tipY, angle, Math.max(3, len * 0.3))
  }

  ctx.restore()
}

// ─── internal legend helper ──────────────────────────────────────────────────

function drawLegend(ctx, ax, label, color, lineW) {
  const w = ax._axisW ?? 480
  const h = ax._axisH ?? 360

  const padRight = 10
  const padTop   = 10
  const lineLen  = 20
  const gap      = 5

  ctx.font = '12px sans-serif'
  const textW = ctx.measureText(label).width

  const rx = w / 2 - padRight - textW - gap - lineLen
  const ry = -h / 2 + padTop

  ctx.strokeStyle = color
  ctx.lineWidth   = lineW ?? 2
  ctx.setLineDash([])
  ctx.beginPath()
  ctx.moveTo(rx, ry)
  ctx.lineTo(rx + lineLen, ry)
  ctx.stroke()

  ctx.fillStyle    = 'rgba(255,255,255,0.85)'
  ctx.textAlign    = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, rx + lineLen + gap, ry)
}
