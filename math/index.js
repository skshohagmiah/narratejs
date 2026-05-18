import { timeline } from '../src/timeline.js'

let _id = 0
const uid = p => `${p}-${++_id}`
function push(e) { timeline.events.push({ time: timeline.clock, ...e }) }

export function latex(content, props = {}) {
  push({ type: 'latex', id: props.id ?? uid('latex'), content, props })
}

export function axes(props) {
  push({ type: 'axes', id: props.id ?? uid('axes'), props })
}

export function plotFunction(props) {
  push({ type: 'plot-fn', id: props.id ?? uid('plot'), props })
}

export function plotData(props) {
  push({ type: 'plot-data', id: props.id ?? uid('pdata'), props })
}

export function numberLine(props) {
  push({ type: 'number-line', id: props.id ?? uid('nline'), props })
}

export function vectorField(props) {
  push({ type: 'vec-field', id: props.id ?? uid('vfield'), props })
}
