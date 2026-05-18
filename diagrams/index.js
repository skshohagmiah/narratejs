import { timeline } from '../src/timeline.js'

let _id = 0
const uid = p => `${p}-${++_id}`
function push(e) { timeline.events.push({ time: timeline.clock, ...e }) }

function diagramShape(shape) {
  return function(props) {
    push({ type: 'diagram', shape, id: props.id ?? uid(shape), props })
  }
}

export const server       = diagramShape('server')
export const database     = diagramShape('database')
export const cache        = diagramShape('cache')
export const queue        = diagramShape('queue')
export const loadbalancer = diagramShape('loadbalancer')
export const cdn          = diagramShape('cdn')
export const firewall     = diagramShape('firewall')
export const gateway      = diagramShape('gateway')
export const container    = diagramShape('container')
export const pod          = diagramShape('pod')
export const cluster      = diagramShape('cluster')
export const internet     = diagramShape('internet')
export const router       = diagramShape('router')
export const dns          = diagramShape('dns')
export const vpc          = diagramShape('vpc')
export const s3           = diagramShape('s3')
export const lambda       = diagramShape('lambda')
export const awsCloud     = diagramShape('awsCloud')
export const gcpCloud     = diagramShape('gcpCloud')
export const browser      = diagramShape('browser')
export const mobile       = diagramShape('mobile')
export const desktop      = diagramShape('desktop')
export const user         = diagramShape('user')
export const users        = diagramShape('users')
export const admin        = diagramShape('admin')
export const developer    = diagramShape('developer')
export const metrics      = diagramShape('metrics')
export const logs         = diagramShape('logs')
export const alert        = diagramShape('alert')
export const dashboard    = diagramShape('dashboard')

export function customSVG(props) {
  push({ type: 'diagram', shape: 'customSVG', id: props.id ?? uid('svg'), props })
}
