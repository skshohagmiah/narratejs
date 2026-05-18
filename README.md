# NarrateJS

**Write code. Tell stories. Export video.**

NarrateJS is a JavaScript animation library. You write code, it becomes an animation. No timelines to drag, no keyframes to configure, no classes to extend. Just functions, called in order.

```javascript
import { circle, text, morph, wait, fadeout, exportVideo } from 'narratejs'

// A circle appears
circle({ id: 'shape', at: 'center', radius: 80, color: '#3b82f6' })
wait(1)

// It transforms into a square
morph({ target: 'shape', to: { type: 'rect', width: 140, height: 140 } })
wait(1)

// A label writes itself in
text('Shape morphing', { at: [0, -160], size: 36, color: 'white', animate: 'write' })
wait(2)

fadeout('all')
exportVideo('morphing.mp4')
```

That's the whole thing. The order you write is the order it plays.

---

## What can you make with it?

Anything that moves. Some examples:

- **Explainer videos** — walk through how an algorithm works step by step
- **System diagrams** — show how data flows through a distributed system
- **Math animations** — visualize equations, functions, transformations
- **Code walkthroughs** — highlight lines as you explain them
- **Data stories** — animate charts and graphs as you narrate
- **CS concepts** — sorting algorithms, tree traversals, graph searches
- **Architecture docs** — living diagrams that actually explain themselves

---

## Installation

```bash
npm install narratejs
```

Works in the browser and Node.js.

---

## How it works

Every function you call adds an event to a global timeline. `wait()` advances the clock. When you call `exportVideo()` or `render()` it plays everything back.

```
circle({ color: 'blue' })   →  timeline: [circle at t=0s]
wait(1)                      →  clock moves to t=1s
rect({ color: 'red' })      →  timeline: [circle at t=0s, rect at t=1s]
exportVideo('out.mp4')       →  renders the timeline
```

No setup. No boilerplate. That is the entire model.

---

## It is just JavaScript

Because there are no special primitives, all of JavaScript works naturally:

```javascript
import { rect, text, swap, highlight, wait } from 'narratejs'

// loops
const values = [5, 3, 8, 1, 9, 2]
values.forEach((v, i) => {
  rect({
    id: `bar-${i}`,
    at: [-250 + i * 90, 0],
    width: 70,
    height: v * 40,
    color: '#3b82f6',
  })
})

wait(1)

// if/else
for (let i = 0; i < values.length - 1; i++) {
  if (values[i] > values[i + 1]) {
    highlight({ element: `bar-${i}`, color: 'red' })
    wait(0.3)
    swap({ elements: [`bar-${i}`, `bar-${i+1}`] })
    wait(0.3)
  }
}

// functions
function label(msg) {
  text(msg, { at: [0, -200], size: 28, color: 'white', animate: 'fadein' })
  wait(1)
}

label('Bubble sort — one pass done')
```

---

## Multiple scenes via file imports

Each file is a scene. Import files in order, they play in order.

```
my-video/
├── 01-intro.js
├── 02-the-problem.js
├── 03-the-solution.js
└── main.js
```

```javascript
// main.js
import { configure, exportVideo } from 'narratejs'

configure({ width: 1920, height: 1080, background: '#0f0f23', fps: 60 })

import './01-intro'
import './02-the-problem'
import './03-the-solution'

exportVideo('final.mp4', { quality: '4k' })
```

You can also use `scene()` as a separator inside a single file:

```javascript
import { scene, text, circle, wait, fadeout } from 'narratejs'

scene('intro')
text('Part one', { at: 'center', size: 64 })
wait(2)
fadeout('all')

scene('main')
circle({ at: 'center', radius: 100, color: 'blue' })
wait(2)
```

---

## Core API

### Timing

```javascript
wait(2)           // pause 2 seconds
wait(0.5)         // pause half a second
scene('name')     // start a new scene (clears canvas)
fadeout('all')    // fade everything out
fadeout('box1')   // fade one element out by id
```

### Basic shapes

```javascript
import { circle, rect, line, arrow, text, code, latex, image, svg } from 'narratejs'

circle({
  id: 'c1',
  at: 'center',             // 'center' | 'top' | 'bottom' | [x, y]
  radius: 60,
  color: '#3b82f6',
  border: { color: 'white', width: 2 },
  opacity: 1,
  animate: 'pop',           // 'pop' | 'draw' | 'fadein'
})

rect({
  id: 'r1',
  at: [100, 0],
  width: 200,
  height: 120,
  color: '#10b981',
  radius: 12,               // rounded corners
  animate: 'fadein',
})

line({
  id: 'l1',
  from: [-300, 0],
  to: [300, 0],
  color: '#444',
  width: 2,
  style: 'dashed',          // 'solid' | 'dashed' | 'dotted'
  animate: true,
})

arrow({
  id: 'a1',
  from: 'box1',             // element id or [x, y]
  to: 'box2',
  label: 'sends data',
  color: 'white',
  style: 'curved',          // 'straight' | 'curved' | 'dashed'
  flow: true,               // animated flowing dots
  bidirectional: false,
})

text('Hello', {
  id: 't1',
  at: 'center',
  size: 48,
  color: 'white',
  font: 'JetBrains Mono',
  weight: 'bold',
  animate: 'write',         // 'write' | 'fadein' | 'slide'
})

code(`
function binarySearch(arr, target) {
  let left = 0, right = arr.length - 1
  while (left <= right) {
    const mid = Math.floor((left + right) / 2)
    if (arr[mid] === target) return mid
    if (arr[mid] < target) left = mid + 1
    else right = mid - 1
  }
  return -1
}
`, {
  id: 'snippet',
  at: 'center',
  language: 'javascript',
  theme: 'dracula',
  size: 22,
  highlight: [4],           // highlight line 4
  animate: 'type',          // 'type' | 'fadein'
})

latex('\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}', {
  id: 'eq',
  at: 'center',
  size: 64,
  color: 'white',
  animate: 'write',
})

image('./photo.png', {
  id: 'img',
  at: 'center',
  width: 400,
  animate: 'fadein',
})

// Any custom SVG
svg(`<svg viewBox="0 0 100 100"><polygon points="50,5 95,95 5,95" fill="gold"/></svg>`, {
  id: 'triangle',
  at: 'center',
  size: 200,
  animate: 'pop',
})
```

### Diagram shapes

Diagram shapes are SVG-based icons for technical diagrams. Every shape is fully customizable and animatable.

```javascript
import {
  server, database, cache, queue,
  loadbalancer, cdn, firewall, gateway,
  container, pod, cluster,
  internet, router, dns, vpc,
  s3, lambda, awsCloud, gcpCloud,
  browser, mobile, desktop,
  user, users, admin, developer,
  metrics, logs, alert, dashboard,
  customSVG,
} from 'narratejs/diagrams'
```

Every diagram shape takes the same props:

```javascript
server({
  id: 'node-1',
  label: 'API Server',
  sublabel: '500K req/sec',     // smaller text below label
  at: [-300, 0],
  size: 'md',                   // 'sm' | 'md' | 'lg' | 'xl'
  color: '#3b82f6',
  borderColor: '#60a5fa',
  status: 'online',             // 'online' | 'offline' | 'warning' | 'error'
  badge: 'x3',                  // small badge
  animate: 'fadein',            // 'fadein' | 'draw' | 'pop' | 'slide'
  pulse: false,
  glow: false,
})
```

### Connections

```javascript
import { connect, disconnect } from 'narratejs'

connect({
  id: 'link-1',
  from: 'api',
  to: 'db',
  label: 'SQL query',
  color: '#888',
  style: 'curved',              // 'straight' | 'curved' | 'dashed' | 'dotted'
  flow: true,                   // animated flowing dots along path
  bidirectional: false,
  animate: true,
})

disconnect({ from: 'api', to: 'db' })
```

### Layout

```javascript
import { layout } from 'narratejs'

server({ id: 'n1', label: 'Node 1' })
server({ id: 'n2', label: 'Node 2' })
server({ id: 'n3', label: 'Node 3' })

layout({
  type: 'horizontal',           // 'horizontal' | 'vertical' | 'grid' | 'circular' | 'custom'
  elements: ['n1', 'n2', 'n3'],
  gap: 150,
  align: 'center',
})

// Grid
layout({ type: 'grid', elements: ['a','b','c','d','e','f'], cols: 3, gap: 80 })

// Circular
layout({ type: 'circular', elements: ['s1','s2','s3','s4'], radius: 200 })

// Manual positions
layout({
  type: 'custom',
  positions: {
    api:   [-300, 0],
    kafka: [0, 0],
    db:    [300, 0],
  }
})
```

### Animation effects

```javascript
import {
  show, hide,
  highlight, spotlight,
  morph, move, scale, rotate,
  shake, pulse,
  zoomIn, zoomOut, pan, focus,
  annotate,
} from 'narratejs'

show('box1')
hide('box1')

highlight({ element: 'box1', color: '#f59e0b', label: 'Bottleneck!', duration: 2 })

spotlight({ element: 'kafka', label: 'Focus here', duration: 3 })

// Morph a shape into another
morph({ target: 'shape', to: { type: 'rect', radius: '50%' }, duration: 1 })

// Morph an equation
morph({ target: 'eq', to: latex('e^{i\\pi} + 1 = 0'), duration: 1.5 })

move({ element: 'box1', to: [300, 0], duration: 1, easing: 'ease-in-out' })
scale({ element: 'box1', to: 1.5, duration: 0.5 })
rotate({ element: 'arrow1', degrees: 90, duration: 0.5 })
shake({ element: 'server1' })
pulse({ element: 'db', duration: 2 })

zoomIn({ element: 'api', level: 2, duration: 1 })
zoomOut({ duration: 1 })
pan({ to: [300, 0], duration: 1 })
focus({ element: 'db', duration: 1 })

annotate({ element: 'kafka', label: 'Message broker', direction: 'top' })
```

### Math

```javascript
import { latex, axes, plotFunction, plotData, numberLine } from 'narratejs/math'

latex('f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}', {
  at: 'center', size: 52, animate: 'write',
})

axes({
  id: 'ax',
  at: 'center',
  x: { from: -5, to: 5, label: 'x' },
  y: { from: 0, to: 10, label: 'f(x)' },
})

plotFunction({ on: 'ax', fn: x => x * x, color: '#3b82f6', label: 'y = x²', animate: true })

plotData({ on: 'ax', data: [2, 5, 3, 8, 6], type: 'bar', color: '#10b981', animate: true })

numberLine({ from: -5, to: 5, at: [0, 200], highlight: [2], animate: true })
```

### Diagram templates

```javascript
import { architectureDiagram, flowchart, sequenceDiagram } from 'narratejs/templates'

architectureDiagram({
  nodes: [
    { id: 'browser', shape: 'browser',  label: 'Browser',    color: '#3b82f6' },
    { id: 'api',     shape: 'server',   label: 'API',        color: '#10b981' },
    { id: 'db',      shape: 'database', label: 'PostgreSQL', color: '#06b6d4' },
  ],
  edges: [
    { from: 'browser', to: 'api', label: 'HTTP', flow: true },
    { from: 'api',     to: 'db',  label: 'SQL',  flow: true },
  ],
  layout: 'horizontal',
  animate: true,
})

flowchart({
  nodes: [
    { id: 'start',  type: 'start',    label: 'Start'         },
    { id: 'check',  type: 'decision', label: 'Cache hit?'    },
    { id: 'hit',    type: 'action',   label: 'Return cached' },
    { id: 'miss',   type: 'action',   label: 'Fetch from DB' },
    { id: 'end',    type: 'end',      label: 'End'           },
  ],
  edges: [
    { from: 'start', to: 'check'              },
    { from: 'check', to: 'hit',   label: 'Yes' },
    { from: 'check', to: 'miss',  label: 'No'  },
    { from: 'hit',   to: 'end'                },
    { from: 'miss',  to: 'end'                },
  ],
})

sequenceDiagram({
  actors: ['Client', 'API', 'Database'],
  steps: [
    { from: 'Client',   to: 'API',      message: 'GET /users' },
    { from: 'API',      to: 'Database', message: 'SELECT *'   },
    { from: 'Database', to: 'API',      message: 'rows[]'     },
    { from: 'API',      to: 'Client',   message: '200 OK'     },
  ],
})
```

### Render and export

```javascript
import { render, exportVideo, exportFrame, configure } from 'narratejs'

configure({
  width: 1920,
  height: 1080,
  fps: 60,
  background: '#0f0f23',
  defaultFont: 'JetBrains Mono',
})

render('#canvas')                                        // play in browser
render('#canvas', { controls: true })                    // with play/pause/seek

exportVideo('output.mp4')
exportVideo('output.gif')
exportVideo('output.mp4', { fps: 60, quality: '4k' })
exportFrame('thumbnail.png', { at: 5 })                  // single frame
```

---

## Plugin system

```javascript
import { use } from 'narratejs'
import { ThreePlugin } from 'narratejs-three'
import { MapPlugin }   from 'narratejs-map'

use(ThreePlugin)
use(MapPlugin)

cube({ at: 'center', size: 100, rotate: [45, 45, 0] })
worldMap({ highlight: ['BD', 'US'] })
```

---

## More examples

### Sorting algorithm

```javascript
import { rect, text, swap, highlight, wait, exportVideo } from 'narratejs'

const values = [5, 3, 8, 1, 9, 2, 7, 4, 6]

values.forEach((v, i) => {
  rect({ id: `bar-${i}`, at: [-360 + i * 90, 0], width: 70, height: v * 40, color: '#3b82f6' })
  text(String(v), { at: [-360 + i * 90, -(v * 40) / 2 - 20], size: 24, color: 'white' })
})

wait(1)

for (let i = 0; i < values.length; i++) {
  for (let j = 0; j < values.length - i - 1; j++) {
    highlight({ element: `bar-${j}`,   color: '#ef4444' })
    highlight({ element: `bar-${j+1}`, color: '#ef4444' })
    wait(0.3)

    if (values[j] > values[j + 1]) {
      swap({ elements: [`bar-${j}`, `bar-${j+1}`] })
      ;[values[j], values[j + 1]] = [values[j + 1], values[j]]
      wait(0.3)
    }

    highlight({ element: `bar-${j}`,   color: '#3b82f6' })
    highlight({ element: `bar-${j+1}`, color: '#3b82f6' })
  }
  highlight({ element: `bar-${values.length - i - 1}`, color: '#10b981' })
}

exportVideo('bubble-sort.mp4')
```

### Binary search tree traversal

```javascript
import { circle, text, line, wait, highlight, exportVideo } from 'narratejs'

function drawTree(node, x, y, spread) {
  if (!node) return

  circle({ id: `node-${node.val}`, at: [x, y], radius: 30, color: '#3b82f6' })
  text(String(node.val), { at: [x, y], size: 20, color: 'white' })

  if (node.left) {
    line({ from: [x, y + 30], to: [x - spread, y + 70], color: '#555' })
    drawTree(node.left, x - spread, y + 100, spread / 2)
  }
  if (node.right) {
    line({ from: [x, y + 30], to: [x + spread, y + 70], color: '#555' })
    drawTree(node.right, x + spread, y + 100, spread / 2)
  }
}

const tree = {
  val: 8,
  left:  { val: 4, left: { val: 2, left: null, right: null }, right: { val: 6, left: null, right: null } },
  right: { val: 12, left: { val: 10, left: null, right: null }, right: { val: 14, left: null, right: null } },
}

drawTree(tree, 0, -300, 180)
wait(1)

// Search for 6
const path = [8, 4, 6]
path.forEach(val => {
  highlight({ element: `node-${val}`, color: '#f59e0b', label: `Checking ${val}` })
  wait(1)
})

highlight({ element: 'node-6', color: '#10b981', label: 'Found!' })
exportVideo('bst-search.mp4')
```

### Fourier series visualization

```javascript
import { axes, plotFunction, text, wait, exportVideo } from 'narratejs'
import { latex } from 'narratejs/math'

text('Fourier Series', { at: 'top', size: 48, animate: 'write' })
wait(1)

latex('f(x) = \\sum_{n=1}^{N} \\frac{\\sin((2n-1)x)}{2n-1}', {
  at: [0, -100], size: 44, animate: 'write',
})
wait(1)

axes({ id: 'ax', at: [0, 150], x: { from: 0, to: 10 }, y: { from: -2, to: 2 } })

// Add harmonics one by one and watch the square wave form
const harmonics = [1, 3, 5, 7, 9, 11]
harmonics.forEach(n => {
  plotFunction({
    on: 'ax',
    fn: x => Math.sin(n * x) / n,
    color: `hsl(${n * 25}, 80%, 60%)`,
    label: `n = ${n}`,
    animate: true,
  })
  wait(1)
})

exportVideo('fourier.mp4')
```

---

## Roadmap

- [x] Core timeline engine
- [x] Basic shapes
- [x] Diagram shapes
- [x] Connections with flow animation
- [x] Layout system
- [x] Export MP4 / GIF / WebM
- [ ] LaTeX rendering
- [ ] Math utilities (axes, plot, number line)
- [ ] Browser playground at narratejs.io
- [ ] VSCode live preview extension
- [ ] Diagram templates
- [ ] 3D plugin
- [ ] React embed component

---

## License

MIT