import { timeline } from './timeline.js'

// ── ID factory ────────────────────────────────────────────────────────────────
let _seq = 0
export const uid = (p) => `${p}-${++_seq}`

const _CREATION_TYPES = new Set([
  'circle','ellipse','rect','polygon','star','bezier','path','line','arrow',
  'connect','diagram','axes','text','latex','code','image','svg',
  'plot-fn','plot-data','number-line','math-grid','vec-field',
])

export function push(event) {
  timeline.events.push({ time: timeline.clock, ...event })
  // Track when the last scheduled animation will finish (used by afterAnim)
  const defaultDur = timeline.config.defaultAnimDuration ?? 0.65
  let end = timeline.clock
  if (_CREATION_TYPES.has(event.type)) {
    const delay = event.props?.animDelay ?? 0
    let dur = event.props?.animDuration ?? defaultDur
    // type/write animations can be longer than animDuration
    if (event.type === 'code' && event.props?.animate === 'type') {
      dur = Math.max(dur, (event.content?.length ?? 0) * 0.028)
    } else if ((event.type === 'text' || event.type === 'latex') && event.props?.animate === 'write') {
      dur = Math.max(dur, (event.content?.length ?? 0) * 0.04)
    }
    end = timeline.clock + dur + delay
  } else if (event.duration != null) {
    // Cap at 8s — permanent-marker durations like 99 must not poison afterAnim()
    end = timeline.clock + Math.min(event.duration, 8)
  }
  if (end > timeline._lastAnimEnd) timeline._lastAnimEnd = end
}

// ── Config & timing ───────────────────────────────────────────────────────────
export function configure(opts) { Object.assign(timeline.config, opts) }
export function wait(seconds)   { timeline.clock += seconds }
export function scene(name)     { push({ type: 'scene', name }) }

/** Advance clock to when the last queued animation finishes, then add an optional gap. */
export function afterAnim(seconds = 0) {
  const end = timeline._lastAnimEnd
  if (end > timeline.clock) timeline.clock = end
  if (seconds > 0) timeline.clock += seconds
}

// ── Basic shapes ──────────────────────────────────────────────────────────────
export function circle(props)            { push({ type: 'circle',  id: props.id ?? uid('circle'),  props }) }
export function rect(props)              { push({ type: 'rect',    id: props.id ?? uid('rect'),    props }) }
export function line(props)              { push({ type: 'line',    id: props.id ?? uid('line'),    props }) }
export function arrow(props)             { push({ type: 'arrow',   id: props.id ?? uid('arrow'),   props }) }
export function polygon(props)           { push({ type: 'polygon', id: props.id ?? uid('polygon'), props }) }
export function star(props)              { push({ type: 'star',    id: props.id ?? uid('star'),    props }) }
export function ellipse(props)           { push({ type: 'ellipse', id: props.id ?? uid('ellipse'), props }) }
export function bezier(props)            { push({ type: 'bezier',  id: props.id ?? uid('bezier'),  props }) }
export function path(props)              { push({ type: 'path',    id: props.id ?? uid('path'),    props }) }

// content-first shapes
export function text(content, props = {})  { push({ type: 'text',  id: props.id ?? uid('text'),  content, props }) }x
export function code(content, props = {})  { push({ type: 'code',  id: props.id ?? uid('code'),  content, props }) }
export function latex(content, props = {}) { push({ type: 'latex', id: props.id ?? uid('latex'), content, props }) }
export function image(src, props = {})     { push({ type: 'image', id: props.id ?? uid('image'), src, props }) }
export function svg(markup, props = {})    { push({ type: 'svg',   id: props.id ?? uid('svg'),   markup, props }) }

// ── Connections ───────────────────────────────────────────────────────────────
export function connect(props)    { push({ type: 'connect',    id: props.id ?? uid('connect'), props }) }
export function disconnect(props) { push({ type: 'disconnect', ...props }) }

// ── Groups ────────────────────────────────────────────────────────────────────
export function group(ids, groupId) {
  push({ type: 'group', id: groupId ?? uid('group'), ids })
}
export function ungroup(groupId) { push({ type: 'ungroup', id: groupId }) }

// ── Layout ────────────────────────────────────────────────────────────────────
export function layout(props) { push({ type: 'layout', ...props }) }

// ── Visibility ────────────────────────────────────────────────────────────────
export function fadeout(target)  { push({ type: 'fadeout', target }) }
export function fadein(target)   { push({ type: 'fadein',  target }) }
export function show(id)         { push({ type: 'show',    id }) }
export function hide(id)         { push({ type: 'hide',    id }) }

// ── Transform effects ─────────────────────────────────────────────────────────
export function move(props)      { push({ type: 'move',    ...props }) }
export function scale(props)     { push({ type: 'scale',   ...props }) }
export function rotate(props)    { push({ type: 'rotate',  ...props }) }
export function morph(props)     { push({ type: 'morph',   ...props }) }
export function swap(props)      { push({ type: 'swap',    ...props }) }

// ── Visual effects ────────────────────────────────────────────────────────────
export function highlight(props) { push({ type: 'highlight', ...props }) }
export function spotlight(props) { push({ type: 'spotlight', ...props }) }
export function shake(props)     { push({ type: 'shake',     ...props }) }
export function pulse(props)     { push({ type: 'pulse',     ...props }) }
export function glow(props)      { push({ type: 'glow',      ...props }) }
export function annotate(props)  { push({ type: 'annotate',  ...props }) }
export function trace(props)     { push({ type: 'trace',     ...props }) }
export function flash(props)     { push({ type: 'flash',     ...props }) }

// ── Camera / viewport ─────────────────────────────────────────────────────────
export function zoomIn(props)    { push({ type: 'zoom-in',  ...props }) }
export function zoomOut(props)   { push({ type: 'zoom-out', ...props }) }
export function pan(props)       { push({ type: 'pan',      ...props }) }
export function focus(props)     { push({ type: 'focus',    ...props }) }
export function resetCamera(dur) { push({ type: 'reset-camera', duration: dur ?? 1 }) }

// ── Math helpers ──────────────────────────────────────────────────────────────
export function axes(props)                 { push({ type: 'axes',       id: props.id ?? uid('axes'),   props }) }
export function plotFunction(props)         { push({ type: 'plot-fn',    id: props.id ?? uid('plot'),   props }) }
export function plotData(props)             { push({ type: 'plot-data',  id: props.id ?? uid('pdata'),  props }) }
export function numberLine(props)           { push({ type: 'number-line',id: props.id ?? uid('nline'),  props }) }
export function grid(props)                 { push({ type: 'math-grid',  id: props.id ?? uid('grid'),   props }) }
export function vectorField(props)          { push({ type: 'vec-field',  id: props.id ?? uid('vfield'), props }) }

// ── Export / render ───────────────────────────────────────────────────────────
export function exportVideo(filename, opts = {})       { push({ type: 'export-video', filename, opts }) }
export function exportFrame(filename, opts = {})       { push({ type: 'export-frame', filename, opts }) }
export function exportGif(filename, opts = {})         { push({ type: 'export-gif',   filename, opts }) }

export function render(selector, opts = {}) {
  const start = () => {
    const canvas = document.querySelector(selector)
    if (!canvas) { console.error(`NarrateJS: "${selector}" not found`); return }
    import('./renderer.js').then(m => m.startRender(canvas, opts))
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
}

// ── Plugin system ─────────────────────────────────────────────────────────────
export function use(plugin) {
  if (typeof plugin.install === 'function') plugin.install({ push, uid, timeline, configure })
  timeline.plugins.push(plugin)
}
