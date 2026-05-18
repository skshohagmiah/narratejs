export function setDash(ctx, style) {
  if (style === 'dashed') ctx.setLineDash([8, 4])
  else if (style === 'dotted') ctx.setLineDash([2, 4])
  else ctx.setLineDash([])
}

export function arrowTip(ctx, tx, ty, angle, size = 13) {
  ctx.beginPath()
  ctx.moveTo(tx, ty)
  ctx.lineTo(tx - size * Math.cos(angle - 0.38), ty - size * Math.sin(angle - 0.38))
  ctx.lineTo(tx - size * Math.cos(angle + 0.38), ty - size * Math.sin(angle + 0.38))
  ctx.closePath()
  ctx.fill()
}

export function edgePoint(el, angle) {
  if (el.type === 'circle' || el.type === 'ellipse') {
    if (el.type === 'ellipse') {
      const rx = (el.props.rx ?? 80) * el.scale
      const ry = (el.props.ry ?? 50) * el.scale
      const cosA = Math.cos(angle), sinA = Math.sin(angle)
      const len = Math.hypot(rx * sinA, ry * cosA)
      return [el.x + rx * ry * cosA / len, el.y + rx * ry * sinA / len]
    }
    const r = (el.props.radius ?? 50) * el.scale
    return [el.x + Math.cos(angle) * r, el.y + Math.sin(angle) * r]
  }
  const w = ((el.props.width ?? 160) * el.scale) / 2
  const h = ((el.props.height ?? 80) * el.scale) / 2
  const cosA = Math.cos(angle), sinA = Math.sin(angle)
  const tx = cosA !== 0 ? w / Math.abs(cosA) : Infinity
  const ty = sinA !== 0 ? h / Math.abs(sinA) : Infinity
  const t = Math.min(tx, ty)
  return [el.x + cosA * t, el.y + sinA * t]
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const cr = Math.min(r, w / 2, h / 2)
  ctx.moveTo(x + cr, y)
  ctx.lineTo(x + w - cr, y)
  ctx.arcTo(x + w, y, x + w, y + cr, cr)
  ctx.lineTo(x + w, y + h - cr)
  ctx.arcTo(x + w, y + h, x + w - cr, y + h, cr)
  ctx.lineTo(x + cr, y + h)
  ctx.arcTo(x, y + h, x, y + h - cr, cr)
  ctx.lineTo(x, y + cr)
  ctx.arcTo(x, y, x + cr, y, cr)
  ctx.closePath()
}

export function drawCircle(ctx, el) {
  const r = (el.props.radius ?? 50) * el.scale
  ctx.save()
  ctx.translate(el.x, el.y)
  ctx.rotate(el.rotation ?? 0)
  if (el.glow) { ctx.shadowColor = el.color; ctx.shadowBlur = 28 }
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fillStyle = el.color
  ctx.fill()
  if (el.props.border) {
    ctx.strokeStyle = el.props.border.color ?? 'white'
    ctx.lineWidth = el.props.border.width ?? 2
    ctx.stroke()
  }
  ctx.restore()
}

export function drawEllipse(ctx, el) {
  const rx = (el.props.rx ?? 80) * el.scale
  const ry = (el.props.ry ?? 50) * el.scale
  ctx.save()
  ctx.translate(el.x, el.y)
  ctx.rotate(el.rotation ?? 0)
  if (el.glow) { ctx.shadowColor = el.color; ctx.shadowBlur = 28 }
  ctx.beginPath()
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = el.color
  ctx.fill()
  if (el.props.border) {
    ctx.strokeStyle = el.props.border.color ?? 'white'
    ctx.lineWidth = el.props.border.width ?? 2
    ctx.stroke()
  }
  ctx.restore()
}

export function drawRect(ctx, el) {
  const w = (el.props.width ?? 160) * el.scale
  const h = (el.props.height ?? 80) * el.scale
  const r = el.props.radius ?? 0
  const dx = el.shakeX ?? 0
  ctx.save()
  ctx.translate(el.x + dx, el.y)
  ctx.rotate(el.rotation ?? 0)
  if (el.glow) { ctx.shadowColor = el.color; ctx.shadowBlur = 28 }
  ctx.beginPath()
  if (r > 0) roundRectPath(ctx, -w / 2, -h / 2, w, h, r)
  else ctx.rect(-w / 2, -h / 2, w, h)
  ctx.fillStyle = el.color
  ctx.fill()
  if (el.props.border) {
    ctx.strokeStyle = el.props.border.color ?? 'rgba(255,255,255,0.25)'
    ctx.lineWidth = el.props.border.width ?? 1
    ctx.stroke()
  }
  ctx.restore()
}

export function drawPolygon(ctx, el) {
  ctx.save()
  ctx.translate(el.x, el.y)
  ctx.rotate(el.rotation ?? 0)
  ctx.scale(el.scale, el.scale)
  if (el.glow) { ctx.shadowColor = el.color; ctx.shadowBlur = 28 }
  ctx.beginPath()
  if (el.props.points) {
    const pts = el.props.points
    ctx.moveTo(pts[0][0], pts[0][1])
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
    ctx.closePath()
  } else {
    const sides = el.props.sides ?? 6
    const r = el.props.radius ?? 50
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2 - Math.PI / 2
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    ctx.closePath()
  }
  ctx.fillStyle = el.color
  ctx.fill()
  if (el.props.border) {
    ctx.strokeStyle = el.props.border.color ?? 'white'
    ctx.lineWidth = el.props.border.width ?? 2
    ctx.stroke()
  }
  ctx.restore()
}

export function drawStar(ctx, el) {
  const points = el.props.points ?? 5
  const outerR = el.props.outerRadius ?? 60
  const innerR = el.props.innerRadius ?? 25
  ctx.save()
  ctx.translate(el.x, el.y)
  ctx.rotate(el.rotation ?? 0)
  ctx.scale(el.scale, el.scale)
  if (el.glow) { ctx.shadowColor = el.color; ctx.shadowBlur = 28 }
  ctx.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2
    const r = i % 2 === 0 ? outerR : innerR
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  ctx.closePath()
  ctx.fillStyle = el.color
  ctx.fill()
  if (el.props.border) {
    ctx.strokeStyle = el.props.border.color ?? 'white'
    ctx.lineWidth = el.props.border.width ?? 2
    ctx.stroke()
  }
  ctx.restore()
}

export function drawBezier(ctx, el) {
  const pts = el.props.points ?? []
  if (pts.length < 4) return
  const style = el.props.style ?? 'solid'
  ctx.save()
  ctx.translate(el.x, el.y)
  ctx.rotate(el.rotation ?? 0)
  ctx.scale(el.scale, el.scale)
  setDash(ctx, style)
  ctx.strokeStyle = el.props.color ?? el.color
  ctx.lineWidth = el.props.width ?? 2
  ctx.beginPath()
  ctx.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i + 2 < pts.length; i += 3) {
    ctx.bezierCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i + 2][0], pts[i + 2][1])
  }
  if (el.props.closed) ctx.closePath()
  ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()
}

export function drawPath(ctx, el) {
  const d = el.props.d ?? ''
  ctx.save()
  ctx.translate(el.x, el.y)
  ctx.rotate(el.rotation ?? 0)
  ctx.scale(el.scale, el.scale)
  ctx.beginPath()
  const tokens = d.trim().split(/(?=[MmLlCcZz])|[\s,]+/).filter(Boolean)
  let i = 0
  while (i < tokens.length) {
    const cmd = tokens[i++]
    if (cmd === 'M' || cmd === 'm') {
      const x = parseFloat(tokens[i++]), y = parseFloat(tokens[i++])
      if (cmd === 'M') ctx.moveTo(x, y); else ctx.moveTo(x, y)
    } else if (cmd === 'L' || cmd === 'l') {
      const x = parseFloat(tokens[i++]), y = parseFloat(tokens[i++])
      ctx.lineTo(x, y)
    } else if (cmd === 'C' || cmd === 'c') {
      const x1 = parseFloat(tokens[i++]), y1 = parseFloat(tokens[i++])
      const x2 = parseFloat(tokens[i++]), y2 = parseFloat(tokens[i++])
      const x = parseFloat(tokens[i++]), y = parseFloat(tokens[i++])
      ctx.bezierCurveTo(x1, y1, x2, y2, x, y)
    } else if (cmd === 'Z' || cmd === 'z') {
      ctx.closePath()
    }
  }
  if (el.props.fill) { ctx.fillStyle = el.props.fill; ctx.fill() }
  if (el.props.stroke) {
    ctx.strokeStyle = el.props.stroke
    ctx.lineWidth = el.props.width ?? 2
    ctx.stroke()
  }
  ctx.restore()
}

export function drawText(ctx, el, cfg) {
  const { size = 28, weight = 'normal', font, align = 'center', baseline = 'middle', maxWidth } = el.props
  ctx.save()
  ctx.translate(el.x, el.y)
  ctx.scale(el.scale, el.scale)
  ctx.rotate(el.rotation ?? 0)
  ctx.font = `${weight} ${size}px ${font ?? cfg.defaultFont}`
  ctx.fillStyle = el.color
  ctx.textAlign = align
  ctx.textBaseline = baseline

  let content = el.content ?? ''
  if (el.writeProgress !== undefined) content = content.slice(0, el.writeProgress)

  if (maxWidth) {
    const words = content.split(' ')
    const lines = []
    let current = ''
    for (const word of words) {
      const test = current ? current + ' ' + word : word
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current)
        current = word
      } else {
        current = test
      }
    }
    if (current) lines.push(current)
    const lineH = size * 1.35
    const startY = -((lines.length - 1) * lineH) / 2
    lines.forEach((line, idx) => ctx.fillText(line, 0, startY + idx * lineH))
  } else {
    ctx.fillText(content, 0, 0)
  }
  ctx.restore()
}

export function drawLine(ctx, el) {
  const { from, to, width: lw = 2, style = 'solid', startArrow = false, endArrow = true } = el.props
  if (!from || !to) return
  let [fx, fy] = from
  let [tx, ty] = to

  const angle = Math.atan2(ty - fy, tx - fx)
  const hl = 13

  ctx.save()
  ctx.strokeStyle = el.color
  ctx.fillStyle = el.color
  ctx.lineWidth = lw
  setDash(ctx, style)

  if (el.drawProgress !== undefined) {
    tx = fx + (tx - fx) * el.drawProgress
    ty = fy + (ty - fy) * el.drawProgress
  }

  ctx.beginPath()
  ctx.moveTo(fx, fy)
  ctx.lineTo(endArrow ? tx - Math.cos(angle) * hl : tx, endArrow ? ty - Math.sin(angle) * hl : ty)
  ctx.stroke()
  ctx.setLineDash([])

  if (endArrow) arrowTip(ctx, tx, ty, angle, hl)
  if (startArrow) arrowTip(ctx, fx, fy, angle + Math.PI, hl)
  ctx.restore()
}

export function drawArrow(ctx, el, cfg, elements) {
  let { from, to, width: lw = 2, style = 'solid', label, bidirectional = false, flow = false } = el.props
  if (!from || !to) return

  let fx, fy, tx, ty
  if (typeof from === 'string') {
    const src = elements.get(from)
    if (!src) return
    fx = src.x; fy = src.y
  } else {
    [fx, fy] = from
  }
  if (typeof to === 'string') {
    const dst = elements.get(to)
    if (!dst) return
    tx = dst.x; ty = dst.y
  } else {
    [tx, ty] = to
  }

  const angle = Math.atan2(ty - fy, tx - fx)
  const hl = 13

  ctx.save()
  ctx.strokeStyle = el.color
  ctx.fillStyle = el.color
  ctx.lineWidth = lw
  setDash(ctx, style)

  const endX = tx - Math.cos(angle) * hl
  const endY = ty - Math.sin(angle) * hl
  const startX = bidirectional ? fx + Math.cos(angle) * hl : fx
  const startY = bidirectional ? fy + Math.sin(angle) * hl : fy

  if (style === 'curved') {
    const dist = Math.hypot(tx - fx, ty - fy)
    const cpX = (fx + tx) / 2 - Math.sin(angle) * dist * 0.25
    const cpY = (fy + ty) / 2 + Math.cos(angle) * dist * 0.25
    ctx.beginPath()
    ctx.moveTo(startX, startY)
    ctx.quadraticCurveTo(cpX, cpY, endX, endY)
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.moveTo(startX, startY)
    ctx.lineTo(endX, endY)
    ctx.stroke()
  }

  ctx.setLineDash([])
  arrowTip(ctx, tx, ty, angle, hl)
  if (bidirectional) arrowTip(ctx, fx, fy, angle + Math.PI, hl)

  if (flow) {
    const numDots = 4
    for (let i = 0; i < numDots; i++) {
      const t = ((el.flowOffset ?? 0) + i / numDots) % 1
      ctx.beginPath()
      ctx.arc(fx + (tx - fx) * t, fy + (ty - fy) * t, 3.5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.85)'
      ctx.fill()
    }
  }

  if (label) {
    const mx = (fx + tx) / 2, my = (fy + ty) / 2
    ctx.font = `600 12px ${cfg.defaultFont}`
    ctx.fillStyle = 'rgba(255,255,255,0.65)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, mx - Math.sin(angle) * 16, my + Math.cos(angle) * 16)
  }

  ctx.restore()
}

export function drawConnect(ctx, el, cfg, elements) {
  const { from: fromId, to: toId, label, style = 'straight', flow = false, bidirectional = false } = el.props
  const fromEl = elements.get(fromId)
  const toEl = elements.get(toId)
  if (!fromEl || !toEl) return

  const angle = Math.atan2(toEl.y - fromEl.y, toEl.x - fromEl.x)
  const [sx, sy] = edgePoint(fromEl, angle)
  const [ex, ey] = edgePoint(toEl, angle + Math.PI)
  const hl = 14
  const lw = el.props.width ?? 2

  const endLineX = ex - Math.cos(angle) * hl
  const endLineY = ey - Math.sin(angle) * hl
  const startLineX = bidirectional ? sx + Math.cos(angle) * hl : sx
  const startLineY = bidirectional ? sy + Math.sin(angle) * hl : sy

  ctx.save()
  ctx.strokeStyle = el.color
  ctx.fillStyle = el.color
  ctx.lineWidth = lw

  let cpX, cpY
  if (style === 'curved') {
    const dist = Math.hypot(toEl.x - fromEl.x, toEl.y - fromEl.y)
    cpX = (sx + endLineX) / 2 - Math.sin(angle) * dist * 0.2
    cpY = (sy + endLineY) / 2 + Math.cos(angle) * dist * 0.2
    ctx.beginPath()
    ctx.moveTo(startLineX, startLineY)
    ctx.quadraticCurveTo(cpX, cpY, endLineX, endLineY)
    ctx.stroke()
  } else {
    setDash(ctx, style === 'dashed' ? 'dashed' : style === 'dotted' ? 'dotted' : 'solid')
    ctx.beginPath()
    ctx.moveTo(startLineX, startLineY)
    ctx.lineTo(endLineX, endLineY)
    ctx.stroke()
    ctx.setLineDash([])
  }

  arrowTip(ctx, ex, ey, angle, hl)
  if (bidirectional) arrowTip(ctx, sx, sy, angle + Math.PI, hl)

  if (flow) {
    const numDots = 4
    for (let i = 0; i < numDots; i++) {
      const t = ((el.flowOffset ?? 0) + i / numDots) % 1
      let dotX, dotY
      if (style === 'curved' && cpX !== undefined) {
        const it = 1 - t
        dotX = it * it * sx + 2 * it * t * cpX + t * t * ex
        dotY = it * it * sy + 2 * it * t * cpY + t * t * ey
      } else {
        dotX = sx + (ex - sx) * t
        dotY = sy + (ey - sy) * t
      }
      ctx.beginPath()
      ctx.arc(dotX, dotY, 3.5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.85)'
      ctx.fill()
    }
  }

  if (label) {
    const mx = (sx + ex) / 2, my = (sy + ey) / 2
    ctx.font = `600 13px ${cfg.defaultFont}`
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, mx - Math.sin(angle) * 18, my + Math.cos(angle) * 18)
  }

  ctx.restore()
}

export function drawAnnotate(ctx, el, cfg, elements) {
  const target = elements.get(el.props.element)
  if (!target) return

  const dir = el.props.direction ?? 'top'
  const offsets = { top: [0, -70], bottom: [0, 70], left: [-90, 0], right: [90, 0] }
  const [ox, oy] = offsets[dir] ?? [0, -70]
  const lx = target.x + ox
  const ly = target.y + oy

  ctx.save()
  ctx.globalAlpha = ctx.globalAlpha
  ctx.translate(lx, ly)
  ctx.scale(el.scale, el.scale)
  ctx.rotate(el.rotation ?? 0)

  ctx.font = `600 14px ${cfg.defaultFont}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const labelText = el.props.label ?? ''
  const padX = 10, padY = 6
  const tw = ctx.measureText(labelText).width
  const bw = tw + padX * 2
  const bh = 26

  ctx.beginPath()
  roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, 6)
  ctx.fillStyle = 'rgba(0,0,0,0.6)'
  ctx.fill()
  ctx.strokeStyle = el.color
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = el.color
  ctx.fillText(labelText, 0, 0)
  ctx.restore()

  if (el.props.connector !== false) {
    ctx.save()
    ctx.strokeStyle = el.color
    ctx.lineWidth = 1.5
    ctx.globalAlpha = 0.5
    ctx.setLineDash([4, 3])
    ctx.beginPath()
    ctx.moveTo(lx, ly)
    ctx.lineTo(target.x, target.y)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()
  }
}
