import { timeline } from './timeline.js'

let _id = 0
const uid = (prefix) => `${prefix}-${++_id}`

function push(event) {
  timeline.events.push({ time: timeline.clock, ...event })
}

export function configure(opts) {
  Object.assign(timeline.config, opts)
}

export function wait(seconds) {
  timeline.clock += seconds
}

export function scene(name) {
  push({ type: 'scene', name })
}

export function circle(props) {
  push({ type: 'circle', id: props.id ?? uid('circle'), props })
}

export function rect(props) {
  push({ type: 'rect', id: props.id ?? uid('rect'), props })
}

export function text(content, props = {}) {
  push({ type: 'text', id: props.id ?? uid('text'), content, props })
}

export function line(props) {
  push({ type: 'line', id: props.id ?? uid('line'), props })
}

export function arrow(props) {
  push({ type: 'arrow', id: props.id ?? uid('arrow'), props })
}

export function connect(props) {
  push({ type: 'connect', id: props.id ?? uid('connect'), props })
}

export function disconnect(props) {
  push({ type: 'disconnect', ...props })
}

export function fadeout(target) {
  push({ type: 'fadeout', target })
}

export function show(id) {
  push({ type: 'show', id })
}

export function hide(id) {
  push({ type: 'hide', id })
}

export function highlight(props) {
  push({ type: 'highlight', ...props })
}

export function move(props) {
  push({ type: 'move', ...props })
}

export function scale(props) {
  push({ type: 'scale', ...props })
}

export function rotate(props) {
  push({ type: 'rotate', ...props })
}

export function swap(props) {
  push({ type: 'swap', ...props })
}

export function morph(props) {
  push({ type: 'morph', ...props })
}

export function annotate(props) {
  push({ type: 'annotate', ...props })
}

export function render(selector, opts = {}) {
  const start = () => {
    const canvas = document.querySelector(selector)
    if (!canvas) { console.error(`NarrateJS: "${selector}" not found`); return }
    import('./renderer.js').then(m => m.startRender(canvas, opts))
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
}
