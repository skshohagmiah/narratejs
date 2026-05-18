import { timeline } from './timeline.js'

// ── Easing ────────────────────────────────────────────────────────────────────

function easeOutCubic(t)    { return 1 - Math.pow(1 - t, 3) }
function easeOutBack(t)     { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2) }
function easeInOutCubic(t)  { return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2 }
function lerp(a, b, t)      { return a + (b - a) * t }

function applyEasing(name, t) {
  if (name === 'ease-in-out') return easeInOutCubic(t)
  if (name === 'linear')      return t
  return easeOutCubic(t)
}

// ── Geometry helpers ──────────────────────────────────────────────────────────

function resolveAt(at, cfg) {
  if (!at || at === 'center') return [0, 0]
  if (at === 'top')    return [0, -(cfg.height / 2) + 80]
  if (at === 'bottom') return [0,  (cfg.height / 2) - 80]
  return at
}

// Find where a line from element center at `angle` hits the element boundary
function edgePoint(el, angle) {
  if (el.type === 'circle') {
    const r = (el.props.radius ?? 50) * el.scale
    return [el.x + Math.cos(angle) * r, el.y + Math.sin(angle) * r]
  }
  const w = ((el.props.width  ?? 120) * el.scale) / 2
  const h = ((el.props.height ??  80) * el.scale) / 2
  const cosA = Math.cos(angle), sinA = Math.sin(angle)
  const tx = cosA !== 0 ? w / Math.abs(cosA) : Infinity
  const ty = sinA !== 0 ? h / Math.abs(sinA) : Infinity
  const t  = Math.min(tx, ty)
  return [el.x + cosA * t, el.y + sinA * t]
}

// ── Drawing primitives ────────────────────────────────────────────────────────

function roundRect(ctx, x, y, w, h, r) {
  const cr = Math.min(r, w / 2, h / 2)
  ctx.moveTo(x + cr, y)
  ctx.lineTo(x + w - cr, y)
  ctx.arcTo(x + w, y,     x + w, y + cr,     cr)
  ctx.lineTo(x + w, y + h - cr)
  ctx.arcTo(x + w, y + h, x + w - cr, y + h, cr)
  ctx.lineTo(x + cr, y + h)
  ctx.arcTo(x,     y + h, x,     y + h - cr, cr)
  ctx.lineTo(x,     y + cr)
  ctx.arcTo(x,     y,     x + cr, y,          cr)
  ctx.closePath()
}

function setDash(ctx, style) {
  if (style === 'dashed') ctx.setLineDash([8, 4])
  else if (style === 'dotted') ctx.setLineDash([2, 4])
  else ctx.setLineDash([])
}

function arrowHead(ctx, tx, ty, angle, size = 13) {
  ctx.beginPath()
  ctx.moveTo(tx, ty)
  ctx.lineTo(tx - size * Math.cos(angle - 0.38), ty - size * Math.sin(angle - 0.38))
  ctx.lineTo(tx - size * Math.cos(angle + 0.38), ty - size * Math.sin(angle + 0.38))
  ctx.closePath()
  ctx.fill()
}

// ── Element drawers ───────────────────────────────────────────────────────────

function drawCircle(ctx, el, cfg) {
  const r = (el.props.radius ?? 50) * el.scale
  ctx.save()
  ctx.translate(el.x, el.y)
  if (el.glow) {
    ctx.shadowColor = el.color
    ctx.shadowBlur  = 24
  }
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fillStyle = el.color
  ctx.fill()
  if (el.props.border) {
    ctx.strokeStyle = el.props.border.color ?? 'white'
    ctx.lineWidth   = el.props.border.width ?? 2
    ctx.stroke()
  }
  ctx.restore()
}

function drawRect(ctx, el, cfg) {
  const w = (el.props.width  ?? 160) * el.scale
  const h = (el.props.height ??  80) * el.scale
  const r = el.props.radius ?? 0
  const x = el.x - w / 2
  const y = el.y - h / 2

  ctx.save()
  if (el.glow) {
    ctx.shadowColor = el.color
    ctx.shadowBlur  = 28
  }
  ctx.beginPath()
  if (r > 0) roundRect(ctx, x, y, w, h, r)
  else       ctx.rect(x, y, w, h)
  ctx.fillStyle = el.color
  ctx.fill()
  if (el.props.border) {
    ctx.strokeStyle = el.props.border.color ?? 'rgba(255,255,255,0.25)'
    ctx.lineWidth   = el.props.border.width ?? 1
    ctx.stroke()
  }
  ctx.restore()
}

function drawText(ctx, el, cfg) {
  const { size = 28, weight = 'normal', font } = el.props
  ctx.save()
  ctx.translate(el.x, el.y)
  ctx.scale(el.scale, el.scale)
  ctx.font          = `${weight} ${size}px ${font ?? cfg.defaultFont}`
  ctx.fillStyle     = el.color
  ctx.textAlign     = 'center'
  ctx.textBaseline  = 'middle'
  ctx.fillText(el.content, 0, 0)
  ctx.restore()
}

function drawLine(ctx, el) {
  const { from, to, width: lw = 2, style = 'solid' } = el.props
  ctx.save()
  setDash(ctx, style)
  ctx.strokeStyle = el.color
  ctx.lineWidth   = lw
  ctx.beginPath()
  ctx.moveTo(from[0], from[1])
  ctx.lineTo(to[0],   to[1])
  ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()
}

function drawArrow(ctx, el) {
  const { from, to, width: lw = 2, style = 'solid', label } = el.props
  const [fx, fy] = from
  const [tx, ty] = to
  const angle    = Math.atan2(ty - fy, tx - fx)
  const hl       = 13

  ctx.save()
  setDash(ctx, style)
  ctx.strokeStyle = el.color
  ctx.fillStyle   = el.color
  ctx.lineWidth   = lw
  ctx.beginPath()
  ctx.moveTo(fx, fy)
  ctx.lineTo(tx - Math.cos(angle) * hl, ty - Math.sin(angle) * hl)
  ctx.stroke()
  ctx.setLineDash([])
  arrowHead(ctx, tx, ty, angle, hl)

  if (label) {
    const mx = (fx + tx) / 2, my = (fy + ty) / 2
    ctx.font          = '12px sans-serif'
    ctx.fillStyle     = 'rgba(255,255,255,0.65)'
    ctx.textAlign     = 'center'
    ctx.textBaseline  = 'middle'
    ctx.fillText(label, mx - Math.sin(angle) * 16, my + Math.cos(angle) * 16)
  }
  ctx.restore()
}

function drawConnect(ctx, el, elements, cfg, currentTime) {
  const { from: fromId, to: toId, label, style = 'straight', flow = false } = el.props
  const fromEl = elements.get(fromId)
  const toEl   = elements.get(toId)
  if (!fromEl || !toEl) return

  const angle = Math.atan2(toEl.y - fromEl.y, toEl.x - fromEl.x)
  const [sx, sy] = edgePoint(fromEl,  angle)
  const [ex, ey] = edgePoint(toEl,    angle + Math.PI)
  const hl       = 14
  const lw       = el.props.width ?? 2

  const endLineX = ex - Math.cos(angle) * hl
  const endLineY = ey - Math.sin(angle) * hl

  ctx.save()
  ctx.strokeStyle = el.color
  ctx.fillStyle   = el.color
  ctx.lineWidth   = lw

  if (style === 'curved') {
    const dist = Math.hypot(toEl.x - fromEl.x, toEl.y - fromEl.y)
    const cpX  = (sx + endLineX) / 2 - Math.sin(angle) * dist * 0.2
    const cpY  = (sy + endLineY) / 2 + Math.cos(angle) * dist * 0.2
    ctx.beginPath()
    ctx.moveTo(sx, sy)
    ctx.quadraticCurveTo(cpX, cpY, endLineX, endLineY)
    ctx.stroke()
  } else {
    setDash(ctx, style === 'dashed' ? 'dashed' : 'solid')
    ctx.beginPath()
    ctx.moveTo(sx, sy)
    ctx.lineTo(endLineX, endLineY)
    ctx.stroke()
    ctx.setLineDash([])
  }

  arrowHead(ctx, ex, ey, angle, hl)

  // Flowing dots along the path
  if (flow && el.visible) {
    const numDots = 4
    for (let i = 0; i < numDots; i++) {
      const t = ((el.flowOffset ?? 0) + i / numDots) % 1
      ctx.beginPath()
      ctx.arc(lerp(sx, ex, t), lerp(sy, ey, t), 3.5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.85)'
      ctx.fill()
    }
  }

  if (label) {
    const mx = (sx + ex) / 2, my = (sy + ey) / 2
    ctx.font          = `600 13px ${cfg.defaultFont}`
    ctx.fillStyle     = 'rgba(255,255,255,0.6)'
    ctx.textAlign     = 'center'
    ctx.textBaseline  = 'middle'
    ctx.fillText(label, mx - Math.sin(angle) * 18, my + Math.cos(angle) * 18)
  }

  ctx.restore()
}

function drawAnnotate(ctx, el, elements, cfg) {
  const target = elements.get(el.props.element)
  if (!target) return
  const dir = el.props.direction ?? 'top'
  const offsets = { top: [0, -60], bottom: [0, 60], left: [-80, 0], right: [80, 0] }
  const [ox, oy] = offsets[dir] ?? [0, -60]
  const lx = target.x + ox, ly = target.y + oy

  ctx.save()
  ctx.translate(lx, ly)
  ctx.scale(el.scale, el.scale)
  ctx.font          = `600 14px ${cfg.defaultFont}`
  ctx.fillStyle     = el.color
  ctx.textAlign     = 'center'
  ctx.textBaseline  = 'middle'
  // Small bubble background
  const pad = 8
  const tw  = ctx.measureText(el.props.label).width
  ctx.fillStyle = 'rgba(0,0,0,0.55)'
  roundRect(ctx, -(tw / 2 + pad), -12, tw + pad * 2, 24, 6)
  ctx.fill()
  ctx.fillStyle = el.color
  ctx.fillText(el.props.label, 0, 0)
  ctx.restore()
}

// ── Tween helpers ─────────────────────────────────────────────────────────────

function addTween(tweens, tween) {
  tweens.push(tween)
}

function scheduleAnimIn(el, currentTime, tweens) {
  const anim     = el.props.animate ?? 'fadein'
  const duration = el.props.animDuration ?? 0.45

  if (anim === 'pop') {
    addTween(tweens, { type: 'opacity', element: el, from: 0, to: 1, duration: duration * 0.6, startTime: currentTime })
    el.scale = 0
    addTween(tweens, { type: 'scale',   element: el, from: 0, to: 1, duration, startTime: currentTime, easing: 'outBack' })
  } else if (anim === 'slide') {
    const origY = el.y
    el.y = origY + 35
    addTween(tweens, { type: 'opacity', element: el, from: 0, to: 1, duration, startTime: currentTime })
    addTween(tweens, { type: 'posY',    element: el, from: origY + 35, to: origY, duration, startTime: currentTime })
  } else {
    // fadein (default)
    addTween(tweens, { type: 'opacity', element: el, from: 0, to: 1, duration, startTime: currentTime })
  }
}

function scheduleFadeout(el, currentTime, tweens, duration = 0.45) {
  addTween(tweens, { type: 'fadeout', element: el, duration, startTime: currentTime })
}

// ── Main render entry ─────────────────────────────────────────────────────────

export function startRender(canvas, opts = {}) {
  const { config, events } = timeline
  const ctx = canvas.getContext('2d')
  const dpr = window.devicePixelRatio ?? 1

  canvas.width        = config.width  * dpr
  canvas.height       = config.height * dpr
  canvas.style.width  = config.width  + 'px'
  canvas.style.height = config.height + 'px'
  ctx.scale(dpr, dpr)

  const sorted = [...events].sort((a, b) => a.time - b.time)
  const totalDuration = (sorted.at(-1)?.time ?? 0) + 2

  /** @type {Map<string, object>} */
  const elements  = new Map()
  const tweens    = []
  let nextIdx     = 0
  let startTs     = null
  let rafId       = null
  const looping   = opts.loop !== false

  // ── Event processor ─────────────────────────────────────────────────────────

  function processEvents(t) {
    while (nextIdx < sorted.length && sorted[nextIdx].time <= t) {
      handle(sorted[nextIdx], t)
      nextIdx++
    }
  }

  function handle(event, t) {
    switch (event.type) {

      case 'circle':
      case 'rect': {
        const pos = resolveAt(event.props.at, config)
        const el  = {
          type: event.type, id: event.id, props: event.props,
          x: pos[0], y: pos[1], opacity: 0, scale: 1,
          color: event.props.color ?? (event.type === 'circle' ? '#3b82f6' : '#10b981'),
          visible: true, zIndex: elements.size, glow: false,
        }
        elements.set(event.id, el)
        scheduleAnimIn(el, t, tweens)
        break
      }

      case 'text': {
        const pos = resolveAt(event.props.at, config)
        const el  = {
          type: 'text', id: event.id, props: event.props, content: event.content,
          x: pos[0], y: pos[1], opacity: 0, scale: 1,
          color: event.props.color ?? 'white',
          visible: true, zIndex: elements.size,
        }
        elements.set(event.id, el)
        scheduleAnimIn(el, t, tweens)
        break
      }

      case 'line':
      case 'arrow': {
        const el = {
          type: event.type, id: event.id, props: event.props,
          x: 0, y: 0, opacity: 0, scale: 1,
          color: event.props.color ?? '#888',
          visible: true, zIndex: elements.size,
        }
        elements.set(event.id, el)
        scheduleAnimIn(el, t, tweens)
        break
      }

      case 'connect': {
        const el = {
          type: 'connect', id: event.id, props: event.props,
          x: 0, y: 0, opacity: 0, scale: 1, flowOffset: 0,
          color: event.props.color ?? '#555',
          visible: true, zIndex: elements.size,
        }
        elements.set(event.id, el)
        scheduleAnimIn(el, t, tweens)
        break
      }

      case 'annotate': {
        const el = {
          type: 'annotate', id: event.id, props: event.props,
          x: 0, y: 0, opacity: 0, scale: 1,
          color: event.props.color ?? '#f59e0b',
          visible: true, zIndex: elements.size,
        }
        elements.set(event.id, el)
        scheduleAnimIn(el, t, tweens)
        break
      }

      case 'fadeout': {
        if (event.target === 'all') elements.forEach(el => scheduleFadeout(el, t, tweens))
        else {
          const el = elements.get(event.target)
          if (el) scheduleFadeout(el, t, tweens)
        }
        break
      }

      case 'scene': {
        elements.forEach(el => scheduleFadeout(el, t, tweens, 0.3))
        break
      }

      case 'show': {
        const el = elements.get(event.id)
        if (el) { el.visible = true; scheduleAnimIn(el, t, tweens) }
        break
      }

      case 'hide': {
        const el = elements.get(event.id)
        if (el) scheduleFadeout(el, t, tweens)
        break
      }

      case 'highlight': {
        const el = elements.get(event.element)
        if (!el) break
        const orig = el.color
        addTween(tweens, { type: 'color', element: el, to: event.color ?? '#f59e0b', duration: 0.18, startTime: t })
        el.glow = true
        if (event.duration) {
          addTween(tweens, { type: 'color', element: el, to: orig, duration: 0.18, startTime: t + event.duration })
          addTween(tweens, { type: 'glow',  element: el, to: false, duration: 0.1,  startTime: t + event.duration + 0.2 })
        }
        break
      }

      case 'move': {
        const el = elements.get(event.element)
        if (!el) break
        const to = resolveAt(event.to, config)
        addTween(tweens, {
          type: 'posXY', element: el,
          fromX: el.x, fromY: el.y, toX: to[0], toY: to[1],
          duration: event.duration ?? 0.8, startTime: t, easing: event.easing ?? 'ease-out',
        })
        break
      }

      case 'scale': {
        const el = elements.get(event.element)
        if (!el) break
        addTween(tweens, { type: 'scale', element: el, from: el.scale, to: event.to ?? 1, duration: event.duration ?? 0.5, startTime: t })
        break
      }

      case 'swap': {
        const [id1, id2] = event.elements
        const a = elements.get(id1), b = elements.get(id2)
        if (!a || !b) break
        const dur = event.duration ?? 0.4
        addTween(tweens, { type: 'posXY', element: a, fromX: a.x, fromY: a.y, toX: b.x, toY: b.y, duration: dur, startTime: t })
        addTween(tweens, { type: 'posXY', element: b, fromX: b.x, fromY: b.y, toX: a.x, toY: a.y, duration: dur, startTime: t })
        break
      }

      case 'disconnect': {
        elements.forEach(el => {
          if (el.type === 'connect' &&
             (el.props.from === event.from || !event.from) &&
             (el.props.to   === event.to   || !event.to)) {
            scheduleFadeout(el, t, tweens)
          }
        })
        break
      }
    }
  }

  // ── Tween updater ────────────────────────────────────────────────────────────

  function updateTweens(t) {
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw      = tweens[i]
      const elapsed = t - tw.startTime
      if (elapsed < 0) continue
      const raw     = Math.min(1, elapsed / tw.duration)

      switch (tw.type) {
        case 'opacity': {
          const e = easeOutCubic(raw)
          tw.element.opacity = lerp(tw.from, tw.to, e)
          break
        }
        case 'fadeout': {
          tw.element.opacity = 1 - easeOutCubic(raw)
          if (raw >= 1) tw.element.visible = false
          break
        }
        case 'scale': {
          const e = tw.easing === 'outBack' ? easeOutBack(raw) : easeOutCubic(raw)
          tw.element.scale = lerp(tw.from, tw.to, e)
          break
        }
        case 'posY': {
          tw.element.y = lerp(tw.from, tw.to, easeOutCubic(raw))
          break
        }
        case 'posXY': {
          const e = applyEasing(tw.easing, raw)
          tw.element.x = lerp(tw.fromX, tw.toX, e)
          tw.element.y = lerp(tw.fromY, tw.toY, e)
          break
        }
        case 'color': {
          if (raw >= 1) tw.element.color = tw.to
          break
        }
        case 'glow': {
          if (raw >= 1) tw.element.glow = tw.to
          break
        }
      }

      if (raw >= 1) tweens.splice(i, 1)
    }

    // Advance flow animations
    elements.forEach(el => {
      if (el.type === 'connect' && el.props.flow && el.visible && el.opacity > 0.3) {
        el.flowOffset = ((el.flowOffset ?? 0) + 0.006) % 1
      }
    })
  }

  // ── Draw ─────────────────────────────────────────────────────────────────────

  function draw(t) {
    const w = config.width, h = config.height

    // Background
    ctx.fillStyle = config.background
    ctx.fillRect(0, 0, w, h)

    // Subtle center glow
    const grd = ctx.createRadialGradient(w/2, h/2, 0, w/2, h/2, w * 0.65)
    grd.addColorStop(0, 'rgba(59,130,246,0.04)')
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grd
    ctx.fillRect(0, 0, w, h)

    // Center-origin transform
    ctx.save()
    ctx.translate(w / 2, h / 2)

    const sorted = [...elements.values()].sort((a, b) => a.zIndex - b.zIndex)

    for (const el of sorted) {
      if (!el.visible || el.opacity <= 0.005) continue
      ctx.save()
      ctx.globalAlpha = Math.max(0, Math.min(1, el.opacity))
      ctx.shadowBlur  = 0
      ctx.shadowColor = 'transparent'

      switch (el.type) {
        case 'circle':   drawCircle(ctx, el, config);                                break
        case 'rect':     drawRect(ctx, el, config);                                  break
        case 'text':     drawText(ctx, el, config);                                  break
        case 'line':     drawLine(ctx, el);                                          break
        case 'arrow':    drawArrow(ctx, el);                                         break
        case 'connect':  drawConnect(ctx, el, elements, config, t);                  break
        case 'annotate': drawAnnotate(ctx, el, elements, config);                    break
      }
      ctx.restore()
    }

    ctx.restore()
  }

  // ── Animation loop ────────────────────────────────────────────────────────────

  function frame(ts) {
    if (!startTs) startTs = ts
    const t = (ts - startTs) / 1000

    processEvents(t)
    updateTweens(t)
    draw(t)

    if (t < totalDuration + 0.5) {
      rafId = requestAnimationFrame(frame)
    } else if (looping) {
      elements.clear()
      tweens.length = 0
      nextIdx  = 0
      startTs  = null
      rafId = requestAnimationFrame(frame)
    }
  }

  rafId = requestAnimationFrame(frame)
  return { stop: () => cancelAnimationFrame(rafId) }
}
