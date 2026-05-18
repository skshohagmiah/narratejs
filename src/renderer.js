import { timeline } from './timeline.js'
import { drawCircle, drawEllipse, drawRect, drawPolygon, drawStar, drawBezier, drawPath,
         drawText, drawLine, drawArrow, drawConnect, drawAnnotate,
         setDash, arrowTip, edgePoint, roundRectPath } from './draw/basic.js'
import { drawCode } from './draw/code.js'
import { drawDiagram } from './draw/diagram.js'
import { drawAxes, drawPlot, drawPlotData, drawNumberLine, drawMathGrid, drawVectorField } from './draw/math.js'
import { startRecording, stopRecording, captureFrame } from './export.js'

// ── Easing library ────────────────────────────────────────────────────────────

const ease = {
  linear:       t => t,
  easeIn:       t => t * t,
  easeOut:      t => 1 - (1-t)**2,
  easeInOut:    t => t < .5 ? 2*t*t : 1 - (-2*t+2)**2/2,
  easeOutCubic: t => 1 - (1-t)**3,
  easeOutBack:  t => { const c = 1.70158; return 1+(c+1)*(t-1)**3+c*(t-1)**2 },
  easeOutElastic: t => {
    if (t === 0 || t === 1) return t
    return Math.pow(2,-10*t)*Math.sin((t*10-0.75)*(2*Math.PI)/3)+1
  },
  easeOutBounce: t => {
    if (t < 1/2.75)      return 7.5625*t*t
    if (t < 2/2.75)      return 7.5625*(t-1.5/2.75)**2+0.75
    if (t < 2.5/2.75)    return 7.5625*(t-2.25/2.75)**2+0.9375
    return 7.5625*(t-2.625/2.75)**2+0.984375
  },
}
function applyEase(name, t) { return (ease[name] ?? ease.easeOutCubic)(Math.min(1, Math.max(0, t))) }
function lerp(a, b, t) { return a + (b-a)*t }

// ── Entry point ───────────────────────────────────────────────────────────────

export function startRender(canvas, opts = {}) {
  const { config, events } = timeline
  const ctx = canvas.getContext('2d')
  const dpr = window.devicePixelRatio ?? 1

  canvas.width        = config.width  * dpr
  canvas.height       = config.height * dpr
  canvas.style.width  = config.width  + 'px'
  canvas.style.height = config.height + 'px'
  ctx.scale(dpr, dpr)

  const sorted = [...events].sort((a,b) => a.time - b.time)
  const totalDur = (sorted.at(-1)?.time ?? 0) + 2.5
  const looping  = opts.loop !== false

  // ── State ──────────────────────────────────────────────────────────────────

  const elements = new Map()   // id -> element
  const groups   = new Map()   // groupId -> Set of element ids
  const tweens   = []

  // Viewport / camera
  const vp = { x: 0, y: 0, scale: 1,
               tweenX: 0, tweenY: 0, tweenScale: 1 }

  // Spotlight
  const sl = { active: false, element: null, radius: 200, opacity: 0.78 }

  // Export
  let recorder = null
  let exportFrameAt = null

  let nextIdx  = 0
  let startTs  = null
  let rafId    = null

  // ── Tween helpers ──────────────────────────────────────────────────────────

  function addTween(tw) { tweens.push(tw) }

  function scheduleAnimIn(el, t) {
    const anim  = el.props.animate ?? 'fadein'
    const dur   = el.props.animDuration ?? config.defaultAnimDuration ?? 0.65
    const delay = el.props.animDelay   ?? 0
    const st    = t + delay

    el.opacity = 0
    if (anim === 'pop') {
      el.scale = 0
      addTween({ type:'opacity', element:el, from:0, to:1, duration:dur*0.6, startTime:st })
      addTween({ type:'scale',   element:el, from:0, to:1, duration:dur, startTime:st, easing:'easeOutBack' })
    } else if (anim === 'slide') {
      const origY = el.y
      el.y = origY + 40
      addTween({ type:'opacity', element:el, from:0, to:1, duration:dur, startTime:st })
      addTween({ type:'posY',    element:el, from:origY+40, to:origY, duration:dur, startTime:st })
    } else if (anim === 'draw' || anim === 'write') {
      if (el.type === 'line' || el.type === 'arrow' || el.type === 'bezier') {
        el.drawProgress = 0
        addTween({ type:'draw-progress', element:el, from:0, to:1, duration:dur, startTime:st })
        addTween({ type:'opacity', element:el, from:0, to:1, duration:0.15, startTime:st })
      } else if (el.type === 'text' || el.type === 'latex') {
        // Visible immediately — content is revealed char-by-char via writeProgress
        el.opacity = 1
        const n = (el.content ?? '').length
        el.writeProgress = 0
        addTween({ type:'write-reveal', element:el, totalChars:n, duration:Math.max(dur, n*0.04), startTime:st })
      } else {
        addTween({ type:'opacity', element:el, from:0, to:1, duration:dur, startTime:st })
      }
    } else if (anim === 'type') {
      // Visible immediately — content typed out via typeProgress
      el.opacity = 1
      const raw = (el.content ?? '').length
      el.typeProgress = 0
      addTween({ type:'type-reveal', element:el, totalChars:raw, duration:Math.max(dur, raw*0.028), startTime:st })
    } else if (anim === 'zoom') {
      el.scale = 0.1
      addTween({ type:'scale',   element:el, from:0.1, to:1, duration:dur, startTime:st, easing:'easeOutElastic' })
      addTween({ type:'opacity', element:el, from:0, to:1, duration:dur*0.5, startTime:st })
    } else {
      // fadein (default)
      addTween({ type:'opacity', element:el, from:0, to:1, duration:dur, startTime:st })
    }
  }

  function scheduleFadeout(el, t, dur = 0.45) {
    addTween({ type:'fadeout', element:el, duration:dur, startTime:t })
  }

  function resolveAt(at) {
    if (!at || at === 'center')     return [0, 0]
    if (at === 'top')               return [0, -(config.height/2)+80]
    if (at === 'bottom')            return [0,  (config.height/2)-80]
    if (at === 'top-left')          return [-(config.width/2)+80, -(config.height/2)+80]
    if (at === 'top-right')         return [ (config.width/2)-80, -(config.height/2)+80]
    if (at === 'bottom-left')       return [-(config.width/2)+80,  (config.height/2)-80]
    if (at === 'bottom-right')      return [ (config.width/2)-80,  (config.height/2)-80]
    if (at === 'left')              return [-(config.width/2)+80, 0]
    if (at === 'right')             return [ (config.width/2)-80, 0]
    return at
  }

  // ── Layout calculator ──────────────────────────────────────────────────────

  function applyLayout(event, t) {
    const { type, elements: ids, gap = 140, align = 'center', cols, radius: circR = 200, positions, origin } = event

    if (type === 'custom') {
      for (const [id, pos] of Object.entries(positions ?? {})) {
        const el = elements.get(id)
        if (!el) continue
        const [tx, ty] = resolveAt(pos)
        addTween({ type:'posXY', element:el, fromX:el.x, fromY:el.y, toX:tx, toY:ty, duration:0.6, startTime:t })
      }
      return
    }

    const elList = (ids ?? []).map(id => elements.get(id)).filter(Boolean)
    if (!elList.length) return

    if (type === 'horizontal') {
      const totalW = (elList.length-1) * gap
      elList.forEach((el, i) => {
        const tx = -totalW/2 + i*gap
        addTween({ type:'posXY', element:el, fromX:el.x, fromY:el.y, toX:tx, toY:0, duration:0.6, startTime:t })
      })
    } else if (type === 'vertical') {
      const totalH = (elList.length-1) * gap
      elList.forEach((el, i) => {
        const ty = -totalH/2 + i*gap
        addTween({ type:'posXY', element:el, fromX:el.x, fromY:el.y, toX:0, toY:ty, duration:0.6, startTime:t })
      })
    } else if (type === 'grid') {
      const ncols = cols ?? Math.ceil(Math.sqrt(elList.length))
      const nrows = Math.ceil(elList.length / ncols)
      const ox = origin?.[0] ?? -(ncols-1)*gap/2
      const oy = origin?.[1] ?? -(nrows-1)*gap/2
      elList.forEach((el, i) => {
        const col = i % ncols, row = Math.floor(i/ncols)
        addTween({ type:'posXY', element:el, fromX:el.x, fromY:el.y, toX:ox+col*gap, toY:oy+row*gap, duration:0.6, startTime:t })
      })
    } else if (type === 'circular') {
      elList.forEach((el, i) => {
        const angle = (i/elList.length)*Math.PI*2 - Math.PI/2
        addTween({ type:'posXY', element:el, fromX:el.x, fromY:el.y, toX:Math.cos(angle)*circR, toY:Math.sin(angle)*circR, duration:0.6, startTime:t })
      })
    } else if (type === 'tree') {
      // Simple binary-tree layout — left half / right half recursion
      const mid = Math.floor(elList.length/2)
      const totalW = (elList.length-1)*gap
      elList.forEach((el, i) => {
        addTween({ type:'posXY', element:el, fromX:el.x, fromY:el.y, toX:-totalW/2+i*gap, toY:0, duration:0.6, startTime:t })
      })
    }
  }

  // ── Event processor ────────────────────────────────────────────────────────

  function processEvents(t) {
    while (nextIdx < sorted.length && sorted[nextIdx].time <= t) {
      handle(sorted[nextIdx], t)
      nextIdx++
    }
  }

  function makeEl(partial) {
    return {
      opacity: 0, scale: 1, rotation: 0, shakeX: 0,
      visible: true, glow: false, zIndex: elements.size,
      flowOffset: 0, drawProgress: undefined, writeProgress: undefined, typeProgress: undefined,
      plotProgress: 0,
      ...partial,
    }
  }

  function handle(event, t) {
    const { type } = event

    // ── Shape creation ───────────────────────────────────────────────────────
    const shapeTypes = ['circle','ellipse','rect','polygon','star','bezier','path','line','arrow','connect','diagram','axes','plot-fn','plot-data','number-line','math-grid','vec-field']
    if (shapeTypes.includes(type)) {
      const pos = (event.props?.at !== undefined) ? resolveAt(event.props.at) : [event.props?.x ?? 0, event.props?.y ?? 0]
      const el  = makeEl({
        type, id: event.id, props: event.props ?? {},
        x: pos[0], y: pos[1],
        color: event.props?.color ?? defaultColor(type),
      })
      elements.set(event.id, el)
      scheduleAnimIn(el, t)
      return
    }

    if (type === 'text' || type === 'latex') {
      const pos = resolveAt(event.props?.at)
      const el  = makeEl({
        type, id: event.id, props: event.props ?? {}, content: event.content ?? '',
        x: pos[0], y: pos[1],
        color: event.props?.color ?? 'white',
      })
      elements.set(event.id, el)
      scheduleAnimIn(el, t)
      return
    }

    if (type === 'code') {
      const pos = resolveAt(event.props?.at)
      const el  = makeEl({
        type: 'code', id: event.id, props: event.props ?? {}, content: event.content ?? '',
        x: pos[0], y: pos[1], color: 'white',
      })
      elements.set(event.id, el)
      scheduleAnimIn(el, t)
      return
    }

    if (type === 'image') {
      const pos = resolveAt(event.props?.at)
      const el  = makeEl({
        type: 'image', id: event.id, props: event.props ?? {}, src: event.src,
        x: pos[0], y: pos[1], color: '#333', loaded: false, imgEl: null,
      })
      elements.set(event.id, el)
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => { el.imgEl = img; el.loaded = true }
      img.src = event.src
      scheduleAnimIn(el, t)
      return
    }

    if (type === 'svg') {
      const pos = resolveAt(event.props?.at)
      const el  = makeEl({
        type: 'svg', id: event.id, props: event.props ?? {}, markup: event.markup,
        x: pos[0], y: pos[1], color: '#333', loaded: false, imgEl: null,
      })
      elements.set(event.id, el)
      const blob = new Blob([event.markup], { type: 'image/svg+xml' })
      const url  = URL.createObjectURL(blob)
      const img  = new Image()
      img.onload = () => { el.imgEl = img; el.loaded = true; URL.revokeObjectURL(url) }
      img.onerror= () => URL.revokeObjectURL(url)
      img.src = url
      scheduleAnimIn(el, t)
      return
    }

    // ── Scene & visibility ────────────────────────────────────────────────────
    switch (type) {
      case 'scene':
        elements.forEach(el => scheduleFadeout(el, t, 0.35))
        break

      case 'fadeout':
        if (event.target === 'all') elements.forEach(el => { if (el.visible) scheduleFadeout(el, t) })
        else { const el = elements.get(event.target); if (el) scheduleFadeout(el, t) }
        break

      case 'fadein': {
        const el = elements.get(event.target)
        if (el) { el.visible = true; scheduleAnimIn(el, t) }
        break
      }

      case 'show': { const el = elements.get(event.id); if (el) { el.visible = true; scheduleAnimIn(el, t) } break }
      case 'hide': { const el = elements.get(event.id); if (el) scheduleFadeout(el, t); break }

      // ── Transform ──────────────────────────────────────────────────────────
      case 'move': {
        const targets = expandTargets(event.element)
        targets.forEach(el => {
          const to = resolveAt(event.to)
          addTween({ type:'posXY', element:el, fromX:el.x, fromY:el.y, toX:to[0], toY:to[1],
                     duration:event.duration??0.8, startTime:t, easing:event.easing??'easeOutCubic' })
        })
        break
      }

      case 'scale': {
        const targets = expandTargets(event.element)
        targets.forEach(el =>
          addTween({ type:'scale', element:el, from:el.scale, to:event.to??1,
                     duration:event.duration??0.5, startTime:t, easing:event.easing??'easeOutCubic' })
        )
        break
      }

      case 'rotate': {
        const el = elements.get(event.element)
        if (el) addTween({ type:'rotation', element:el, from:el.rotation??0,
          to:(el.rotation??0) + (event.degrees??90)*(Math.PI/180),
          duration:event.duration??0.5, startTime:t })
        break
      }

      case 'morph': {
        const el = elements.get(event.target)
        if (!el) break
        scheduleFadeout(el, t, event.duration??0.5)
        const newEl = makeEl({ ...el, id: event.target+'__morph',
          props: { ...el.props, ...(event.to ?? {}) },
          color: event.to?.color ?? el.color,
          type: event.to?.type ?? el.type,
          opacity: 0,
        })
        elements.set(event.target, newEl)
        addTween({ type:'opacity', element:newEl, from:0, to:1, duration:event.duration??0.5, startTime:t })
        break
      }

      case 'swap': {
        const [id1, id2] = event.elements
        const a = elements.get(id1), b = elements.get(id2)
        if (!a || !b) break
        const dur = event.duration ?? 0.4
        addTween({ type:'posXY', element:a, fromX:a.x, fromY:a.y, toX:b.x, toY:b.y, duration:dur, startTime:t })
        addTween({ type:'posXY', element:b, fromX:b.x, fromY:b.y, toX:a.x, toY:a.y, duration:dur, startTime:t })
        break
      }

      // ── Visual effects ─────────────────────────────────────────────────────
      case 'highlight': {
        const el = elements.get(event.element)
        if (!el) break
        // Use the stored base color so rapid re-highlights don't corrupt the revert target
        const orig = el._baseColor ?? el.color
        el._baseColor = el._baseColor ?? el.color   // freeze base on first highlight
        el.glow  = true
        el.color = event.color ?? '#f59e0b'          // instant color change
        if (event.duration) {
          addTween({ type:'color', element:el, to:orig, duration:0, startTime:t+event.duration })
          addTween({ type:'glow',  element:el, to:false, duration:0.01, startTime:t+event.duration+0.05 })
          addTween({ type:'clear-base-color', element:el, duration:0.01, startTime:t+event.duration+0.1 })
        }
        break
      }

      case 'glow': {
        const el = elements.get(event.element)
        if (el) {
          el.glow = true
          if (event.duration) addTween({ type:'glow', element:el, to:false, duration:0.01, startTime:t+event.duration })
        }
        break
      }

      case 'flash': {
        const el = elements.get(event.element)
        if (!el) break
        const color = event.color ?? '#ffffff'
        const orig  = el.color
        const n     = event.times ?? 3
        for (let i = 0; i < n; i++) {
          addTween({ type:'color', element:el, to:color, duration:0.08, startTime:t+i*0.2 })
          addTween({ type:'color', element:el, to:orig,  duration:0.08, startTime:t+i*0.2+0.1 })
        }
        break
      }

      case 'shake': {
        const targets = expandTargets(event.element)
        targets.forEach(el =>
          addTween({ type:'shake', element:el, amplitude:event.amplitude??8,
                     frequency:event.frequency??22, duration:event.duration??0.6, startTime:t })
        )
        break
      }

      case 'pulse': {
        const targets = expandTargets(event.element)
        targets.forEach(el =>
          addTween({ type:'pulse', element:el, amplitude:event.amplitude??0.18,
                     frequency:event.frequency??1.8, duration:event.duration??2, startTime:t })
        )
        break
      }

      case 'trace': {
        const el = elements.get(event.element)
        if (el) {
          el.drawProgress = 0
          addTween({ type:'draw-progress', element:el, from:0, to:1, duration:event.duration??1, startTime:t })
        }
        break
      }

      case 'spotlight': {
        const el = elements.get(event.element)
        sl.active  = true
        sl.element = event.element
        sl.radius  = event.radius ?? 160
        sl.opacity = event.opacity ?? 0.76
        addTween({ type:'spotlight-opacity', from:0, to:sl.opacity, duration:0.4, startTime:t })
        if (event.duration) {
          addTween({ type:'spotlight-opacity', from:sl.opacity, to:0, duration:0.4, startTime:t+event.duration,
                     onComplete: () => { sl.active = false } })
        }
        break
      }

      // ── Camera ─────────────────────────────────────────────────────────────
      case 'zoom-in': {
        const targetScale = event.level ?? 2
        const el = event.element ? elements.get(event.element) : null
        const toX = el ? -el.x * targetScale : vp.x
        const toY = el ? -el.y * targetScale : vp.y
        addTween({ type:'vp-scale', from:vp.scale, to:targetScale, duration:event.duration??1, startTime:t })
        addTween({ type:'vp-pos',   fromX:vp.x, fromY:vp.y, toX, toY, duration:event.duration??1, startTime:t })
        break
      }

      case 'zoom-out': {
        const toScale = event.level ?? 1
        addTween({ type:'vp-scale', from:vp.scale, to:toScale, duration:event.duration??1, startTime:t })
        addTween({ type:'vp-pos',   fromX:vp.x, fromY:vp.y, toX:0, toY:0, duration:event.duration??1, startTime:t })
        break
      }

      case 'pan': {
        const to = resolveAt(event.to)
        addTween({ type:'vp-pos', fromX:vp.x, fromY:vp.y, toX:-to[0]*vp.scale, toY:-to[1]*vp.scale,
                   duration:event.duration??1, startTime:t })
        break
      }

      case 'focus': {
        const el = elements.get(event.element)
        if (!el) break
        const toScale = event.level ?? 2
        addTween({ type:'vp-scale', from:vp.scale, to:toScale, duration:event.duration??1, startTime:t })
        addTween({ type:'vp-pos',   fromX:vp.x, fromY:vp.y, toX:-el.x*toScale, toY:-el.y*toScale, duration:event.duration??1, startTime:t })
        break
      }

      case 'reset-camera': {
        addTween({ type:'vp-scale', from:vp.scale, to:1,    duration:event.duration??1, startTime:t })
        addTween({ type:'vp-pos',   fromX:vp.x, fromY:vp.y, toX:0, toY:0, duration:event.duration??1, startTime:t })
        break
      }

      // ── Groups ──────────────────────────────────────────────────────────────
      case 'group':
        groups.set(event.id, new Set(event.ids))
        break
      case 'ungroup':
        groups.delete(event.id)
        break

      // ── Layout ─────────────────────────────────────────────────────────────
      case 'layout':
        applyLayout(event, t)
        break

      // ── Connections ─────────────────────────────────────────────────────────
      case 'disconnect':
        elements.forEach(el => {
          if (el.type === 'connect' &&
             (el.props.from === event.from || !event.from) &&
             (el.props.to   === event.to   || !event.to)) {
            scheduleFadeout(el, t)
          }
        })
        break

      // ── Export ──────────────────────────────────────────────────────────────
      case 'export-video':
        if (!recorder) recorder = startRecording(canvas, { fps: config.fps, filename: event.filename, ...event.opts })
        break

      case 'export-frame':
        exportFrameAt = { filename: event.filename, opts: event.opts }
        break
    }
  }

  // Expand a target which may be an id, array of ids, or group id
  function expandTargets(target) {
    if (!target) return []
    if (Array.isArray(target)) return target.map(id => elements.get(id)).filter(Boolean)
    if (groups.has(target))    return [...groups.get(target)].map(id => elements.get(id)).filter(Boolean)
    const el = elements.get(target)
    return el ? [el] : []
  }

  function defaultColor(type) {
    if (type === 'text' || type === 'latex') return 'white'
    if (type === 'circle') return '#3b82f6'
    if (type === 'line' || type === 'arrow' || type === 'connect') return '#888'
    return '#10b981'
  }

  // ── Tween updater ──────────────────────────────────────────────────────────

  function updateTweens(t) {
    for (let i = tweens.length-1; i >= 0; i--) {
      const tw = tweens[i]
      const elapsed = t - tw.startTime
      if (elapsed < 0) continue
      const raw = Math.min(1, elapsed / tw.duration)

      switch (tw.type) {
        case 'opacity':
          tw.element.opacity = lerp(tw.from, tw.to, applyEase(tw.easing??'easeOutCubic', raw))
          break
        case 'fadeout':
          tw.element.opacity = lerp(1, 0, applyEase('easeOutCubic', raw))
          if (raw >= 1) tw.element.visible = false
          break
        case 'scale':
          tw.element.scale = lerp(tw.from, tw.to, applyEase(tw.easing??'easeOutCubic', raw))
          break
        case 'posY':
          tw.element.y = lerp(tw.from, tw.to, applyEase('easeOutCubic', raw))
          break
        case 'posXY': {
          const e = applyEase(tw.easing??'easeOutCubic', raw)
          tw.element.x = lerp(tw.fromX, tw.toX, e)
          tw.element.y = lerp(tw.fromY, tw.toY, e)
          break
        }
        case 'rotation':
          tw.element.rotation = lerp(tw.from, tw.to, applyEase('easeOutCubic', raw))
          break
        case 'color':
          tw.element.color = tw.to   // apply instantly on the first frame it's active
          break
        case 'glow':
          if (raw >= 1) { tw.element.glow = tw.to; if (tw.onComplete) tw.onComplete() }
          break
        case 'clear-base-color':
          if (raw >= 1) tw.element._baseColor = undefined
          break
        case 'draw-progress':
          tw.element.drawProgress = lerp(tw.from, tw.to, applyEase('easeInOut', raw))
          break
        case 'write-reveal':
          tw.element.writeProgress = Math.floor(lerp(0, tw.totalChars, applyEase('linear', raw)))
          break
        case 'type-reveal':
          tw.element.typeProgress = Math.floor(lerp(0, tw.totalChars, applyEase('linear', raw)))
          break
        case 'shake': {
          const progress = raw
          tw.element.shakeX = tw.amplitude * Math.sin(elapsed * tw.frequency * Math.PI * 2) * (1 - progress)
          break
        }
        case 'pulse':
          tw.element.scale = 1 + tw.amplitude * Math.sin(elapsed * tw.frequency * Math.PI * 2)
          break
        case 'vp-scale':
          vp.scale = lerp(tw.from, tw.to, applyEase('easeInOut', raw))
          break
        case 'vp-pos': {
          const e = applyEase('easeInOut', raw)
          vp.x = lerp(tw.fromX, tw.toX, e)
          vp.y = lerp(tw.fromY, tw.toY, e)
          break
        }
        case 'spotlight-opacity':
          sl.opacity = lerp(tw.from, tw.to, applyEase('easeOutCubic', raw))
          if (raw >= 1 && tw.onComplete) tw.onComplete()
          break
      }

      if (raw >= 1 && tw.type !== 'pulse' && tw.type !== 'shake') {
        tweens.splice(i, 1)
      }
      if (raw >= 1 && (tw.type === 'shake')) {
        tw.element.shakeX = 0
        tweens.splice(i, 1)
      }
    }

    // Advance flow offsets
    elements.forEach(el => {
      if ((el.type === 'connect' || el.type === 'arrow') && el.props?.flow && el.visible && el.opacity > 0.1) {
        el.flowOffset = ((el.flowOffset ?? 0) + 0.005) % 1
      }
      // Plot progress animation
      if ((el.type === 'plot-fn' || el.type === 'plot-data') && el.props?.animate && el.plotProgress < 1) {
        el.plotProgress = Math.min(1, el.plotProgress + 0.008)
      }
    })
  }

  // ── Draw ───────────────────────────────────────────────────────────────────

  function draw(t) {
    const W = config.width, H = config.height
    ctx.clearRect(0, 0, W, H)

    // Background
    ctx.fillStyle = config.background
    ctx.fillRect(0, 0, W, H)

    // Subtle center glow
    const grd = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, W*0.6)
    grd.addColorStop(0, 'rgba(59,130,246,0.035)')
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grd
    ctx.fillRect(0, 0, W, H)

    // Apply viewport
    ctx.save()
    ctx.translate(W/2 + vp.x, H/2 + vp.y)
    ctx.scale(vp.scale, vp.scale)

    const sorted = [...elements.values()].sort((a,b) => a.zIndex - b.zIndex)

    for (const el of sorted) {
      if (!el.visible || el.opacity <= 0.004) continue
      ctx.save()
      ctx.globalAlpha = Math.max(0, Math.min(1, el.opacity))
      ctx.shadowBlur  = 0
      ctx.shadowColor = 'transparent'
      drawEl(ctx, el, t)
      ctx.restore()
    }

    // Spotlight overlay
    if (sl.active && sl.opacity > 0.01) {
      const slEl = sl.element ? elements.get(sl.element) : null
      ctx.save()
      ctx.fillStyle = `rgba(0,0,0,${sl.opacity})`
      ctx.beginPath()
      ctx.rect(-W/2, -H/2, W, H)
      if (slEl) {
        ctx.arc(slEl.x, slEl.y, sl.radius, 0, Math.PI*2, true)
      }
      ctx.fill('evenodd')
      ctx.restore()
    }

    ctx.restore()

    // Export frame capture
    if (exportFrameAt) {
      captureFrame(canvas, exportFrameAt.filename)
      exportFrameAt = null
    }
  }

  function drawEl(ctx, el, t) {
    switch (el.type) {
      case 'circle':      drawCircle(ctx, el, config, elements); break
      case 'ellipse':     drawEllipse(ctx, el, config); break
      case 'rect':        drawRect(ctx, el, config, elements); break
      case 'polygon':     drawPolygon(ctx, el, config); break
      case 'star':        drawStar(ctx, el, config); break
      case 'bezier':      drawBezier(ctx, el, config); break
      case 'path':        drawPath(ctx, el, config); break
      case 'text':        drawText(ctx, el, config); break
      case 'latex':       drawLatex(ctx, el, config); break
      case 'code':        drawCode(ctx, el, config); break
      case 'line':        drawLine(ctx, el, config); break
      case 'arrow':       drawArrow(ctx, el, config, elements); break
      case 'connect':     drawConnect(ctx, el, config, elements); break
      case 'annotate':    drawAnnotate(ctx, el, config, elements); break
      case 'image':       drawImage(ctx, el, config); break
      case 'svg':         drawSvgEl(ctx, el, config); break
      case 'diagram':     drawDiagram(ctx, el, config); break
      case 'axes':        drawAxes(ctx, el, config); break
      case 'plot-fn':     drawPlot(ctx, el, config, elements); break
      case 'plot-data':   drawPlotData(ctx, el, config, elements); break
      case 'number-line': drawNumberLine(ctx, el, config); break
      case 'math-grid':   drawMathGrid(ctx, el, config); break
      case 'vec-field':   drawVectorField(ctx, el, config); break
    }
  }

  // ── Inline draw for image & svg ───────────────────────────────────────────

  function drawImage(ctx, el) {
    const w = el.props.width ?? 200
    ctx.save()
    ctx.translate(el.x + (el.shakeX??0), el.y)
    ctx.rotate(el.rotation ?? 0)
    ctx.scale(el.scale, el.scale)
    if (el.loaded && el.imgEl) {
      const h = el.props.height ?? w * (el.imgEl.naturalHeight / el.imgEl.naturalWidth)
      if (el.props.radius) {
        ctx.save()
        ctx.beginPath()
        roundRectPath(ctx, -w/2, -h/2, w, h, el.props.radius)
        ctx.clip()
      }
      ctx.drawImage(el.imgEl, -w/2, -(el.props.height ?? h)/2, w, el.props.height ?? h)
      if (el.props.radius) ctx.restore()
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'
      ctx.lineWidth = 1
      ctx.strokeRect(-w/2, -(el.props.height??w)/2, w, el.props.height??w)
      ctx.fillStyle = 'rgba(255,255,255,0.05)'
      ctx.fillRect(-w/2, -(el.props.height??w)/2, w, el.props.height??w)
    }
    ctx.restore()
  }

  function drawSvgEl(ctx, el) {
    const size = el.props.size ?? 200
    ctx.save()
    ctx.translate(el.x + (el.shakeX??0), el.y)
    ctx.rotate(el.rotation ?? 0)
    ctx.scale(el.scale, el.scale)
    if (el.loaded && el.imgEl) {
      ctx.drawImage(el.imgEl, -size/2, -size/2, size, size)
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'
      ctx.strokeRect(-size/2, -size/2, size, size)
    }
    ctx.restore()
  }

  // ── LaTeX (MathJax v3 → real SVG paths → Canvas) ────────────────────────────
  // MathJax produces proper SVG with path data (no foreignObject), so drawImage
  // works without taint issues and naturalWidth/Height are set correctly.

  function drawLatex(ctx, el) {
    if (!el._rendered) {
      el._rendered = true
      renderLatex(el)
    }
    if (el._imgEl && el._imgLoaded) {
      const w = el._imgEl.naturalWidth
      const h = el._imgEl.naturalHeight
      ctx.save()
      ctx.translate(el.x + (el.shakeX??0), el.y)
      ctx.rotate(el.rotation ?? 0)
      ctx.scale(el.scale, el.scale)
      if (el.writeProgress !== undefined && el._totalChars) {
        const frac = el.writeProgress / el._totalChars
        ctx.save()
        ctx.beginPath()
        ctx.rect(-w/2, -h/2, w * frac, h)
        ctx.clip()
      }
      ctx.drawImage(el._imgEl, -w/2, -h/2, w, h)
      if (el.writeProgress !== undefined) ctx.restore()
      ctx.restore()
    } else if (!el._imgEl) {
      // Fallback while loading or on error
      ctx.save()
      ctx.translate(el.x + (el.shakeX??0), el.y)
      ctx.font = `italic ${el.props.size ?? 36}px ${config.defaultFont}`
      ctx.fillStyle = el.props.color ?? 'white'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(el.content, 0, 0)
      ctx.restore()
    }
  }

  function renderLatex(el) {
    const MathJax = window.MathJax
    if (!MathJax?.tex2svg) {
      el._rendered = false   // retry next draw call until MathJax is ready
      return
    }
    try {
      const wrapper  = MathJax.tex2svg(el.content, { display: true })
      const svgNode  = wrapper.querySelector('svg')
      if (!svgNode) return

      // Derive target pixel dimensions from the ex-based viewBox
      const vb      = (svgNode.getAttribute('viewBox') ?? '0 0 10 5').split(/\s+/).map(Number)
      const aspect  = vb[2] / Math.max(vb[3], 0.001)
      const pH      = el.props.size ?? 80
      const pW      = Math.round(pH * aspect)
      svgNode.setAttribute('width',  pW + 'px')
      svgNode.setAttribute('height', pH + 'px')

      // Recolor — MathJax SVG uses currentColor; set it explicitly
      const color = el.props.color ?? 'white'
      svgNode.setAttribute('color', color)
      svgNode.querySelectorAll('[fill="currentColor"]').forEach(n => n.setAttribute('fill', color))
      // Remove any explicit black fills (dark-mode adjustment)
      svgNode.querySelectorAll('[fill="#000"],[fill="black"]').forEach(n => n.setAttribute('fill', color))

      const svgStr = new XMLSerializer().serializeToString(svgNode)
      const blob   = new Blob([svgStr], { type: 'image/svg+xml' })
      const url    = URL.createObjectURL(blob)
      const img    = new Image()
      img.onload  = () => {
        el._imgEl = img; el._imgLoaded = true
        el._totalChars = el.content.length
        URL.revokeObjectURL(url)
      }
      img.onerror = () => { el._rendered = false; URL.revokeObjectURL(url) }
      img.src = url
    } catch (e) {
      console.warn('NarrateJS: LaTeX render error', e)
      el._rendered = false
    }
  }

  // ── Animation loop ─────────────────────────────────────────────────────────

  function frame(ts) {
    if (!startTs) startTs = ts
    const t = (ts - startTs) / 1000

    processEvents(t)
    updateTweens(t)
    draw(t)

    if (t < totalDur + 0.5) {
      rafId = requestAnimationFrame(frame)
    } else {
      if (recorder) { stopRecording(recorder); recorder = null }
      if (looping) {
        elements.clear(); tweens.length = 0
        nextIdx = 0; startTs = null
        vp.x = 0; vp.y = 0; vp.scale = 1
        sl.active = false
        rafId = requestAnimationFrame(frame)
      }
    }
  }

  // Playback controls (returned for external use)
  let paused = false, pauseTs = 0, pauseOffset = 0

  if (opts.controls) attachControls(canvas)

  function attachControls(canvas) {
    // Expose via canvas dataset for external buttons
    canvas.dataset.narrate = 'ready'
    canvas._narratePause  = () => { if (!paused) { paused = true;  pauseTs = performance.now() } }
    canvas._narrateResume = () => { if (paused)  { paused = false; pauseOffset += performance.now() - pauseTs; startTs += performance.now() - pauseTs } }
    canvas._narrateSeek   = (sec) => { startTs = performance.now() - sec*1000 }
  }

  rafId = requestAnimationFrame(frame)

  return {
    stop:   () => cancelAnimationFrame(rafId),
    pause:  () => canvas._narratePause?.(),
    resume: () => canvas._narrateResume?.(),
    seek:   (s) => canvas._narrateSeek?.(s),
  }
}
