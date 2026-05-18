import { getIcon } from '../icons.js'

const SIZES = { sm: 56, md: 80, lg: 104, xl: 128 }

// If a Lucide icon is cached, draw it centered and sized to S*0.55
// Returns true when drawn, false while still loading (canvas fallback shows instead)
function tryLucideIcon(ctx, shape, S) {
  const img = getIcon(shape)
  if (!img) return false
  const sz = S * 0.55
  ctx.save()
  ctx.globalAlpha = 0.9
  ctx.drawImage(img, -sz/2, -sz/2, sz, sz)
  ctx.restore()
  return true
}

// ── Helpers ────────────────────────────────────────────────────────────────────

/** Rounded-rect path using arcTo (no ctx.roundRect dependency) */
function rr(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.arcTo(x + w, y,     x + w, y + r,     r)
  ctx.lineTo(x + w, y + h - r)
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h)
  ctx.arcTo(x,      y + h, x,      y + h - r, r)
  ctx.lineTo(x,      y + r)
  ctx.arcTo(x,      y,     x + r,  y,          r)
  ctx.closePath()
}

function setIconStyle(ctx, S) {
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'
  ctx.lineWidth   = S * 0.04
  ctx.lineCap     = 'round'
  ctx.lineJoin    = 'round'
  ctx.fillStyle   = 'rgba(255,255,255,0.18)'
}

// Draw a user silhouette centered at (ox, oy)
function drawUserSilhouette(ctx, S, ox, oy) {
  // Head
  ctx.beginPath()
  ctx.arc(ox, oy - S * 0.1, S * 0.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  // Shoulders arc
  ctx.beginPath()
  ctx.moveTo(ox - S * 0.2, oy + S * 0.15)
  ctx.quadraticCurveTo(ox, oy + S * 0.05, ox + S * 0.2, oy + S * 0.15)
  ctx.stroke()
}

// ── Outer shape paths ──────────────────────────────────────────────────────────

function pathCircleOuter(ctx, S) {
  ctx.beginPath()
  ctx.arc(0, 0, S * 0.5, 0, Math.PI * 2)
}

function pathRoundedRect(ctx, S) {
  const half = S * 0.5
  const r    = S * 0.18
  ctx.beginPath()
  rr(ctx, -half, -half, S, S, r)
}

function pathDiamond(ctx, S) {
  const h = S * 0.5
  ctx.beginPath()
  ctx.moveTo(0, -h)
  ctx.lineTo(h,  0)
  ctx.lineTo(0,  h)
  ctx.lineTo(-h, 0)
  ctx.closePath()
}

function pathCloud(ctx, S, bumps) {
  // bumps = array of [cx, cy, r] for top bumps, plus a flat bottom
  // We build the cloud path manually
  const bw = S * 0.5
  const bh = S * 0.3
  const by = S * 0.1 // bottom y of flat base

  ctx.beginPath()
  if (bumps === 'aws') {
    // AWS-style: large central arc + 2 side arcs + flat bottom
    const br = S * 0.18
    const bl = -bw, brx = bw
    // Bottom flat line
    ctx.moveTo(bl, by)
    ctx.lineTo(brx, by)
    // Right side arc
    ctx.arc(brx - S * 0.05, by - S * 0.12, S * 0.13, Math.PI * 0.1, -Math.PI * 0.5, true)
    // Top right arc
    ctx.arc(S * 0.1, -S * 0.18, br, 0, -Math.PI, true)
    // Top center arc (largest)
    ctx.arc(-S * 0.05, -S * 0.22, S * 0.2, -Math.PI * 0.1, -Math.PI * 0.9, true)
    // Top left arc
    ctx.arc(-S * 0.22, -S * 0.15, S * 0.12, -Math.PI * 0.6, Math.PI * 0.5, true)
    // Left side arc
    ctx.arc(bl + S * 0.07, by - S * 0.1, S * 0.11, -Math.PI * 0.3, Math.PI * 0.5, false)
    ctx.closePath()
  } else if (bumps === 'gcp') {
    // GCP-style: 3 top bumps + flat bottom
    const base = by
    ctx.moveTo(-bw, base)
    ctx.lineTo(bw, base)
    ctx.arc(S * 0.17,  -S * 0.05, S * 0.16, 0,          -Math.PI, true)
    ctx.arc(0,          -S * 0.18, S * 0.18, 0,          -Math.PI, true)
    ctx.arc(-S * 0.17, -S * 0.05, S * 0.16, 0,          Math.PI, false)
    ctx.closePath()
  } else {
    // vpc: simple dashed rect handled elsewhere
    rr(ctx, -S * 0.25, -S * 0.2, S * 0.5, S * 0.4, S * 0.06)
  }
}

// Draw the cylinder outer shape (top/bottom ellipse + body rect)
function drawCylinderOuter(ctx, S, color, glow) {
  const rx  = S * 0.28
  const ry  = S * 0.09
  const top = -S * 0.2
  const bot =  S * 0.2

  ctx.save()
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = 24 }

  // Body rect
  ctx.beginPath()
  ctx.rect(-rx, top, rx * 2, bot - top)
  ctx.fillStyle = color
  ctx.fill()

  // Top ellipse fill (cap)
  ctx.beginPath()
  ctx.ellipse(0, top, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()

  // Bottom ellipse fill
  ctx.beginPath()
  ctx.ellipse(0, bot, rx, ry, 0, 0, Math.PI * 2)
  ctx.fillStyle = adjustColor(color, -20)
  ctx.fill()

  // Strokes for depth
  ctx.strokeStyle = 'rgba(255,255,255,0.15)'
  ctx.lineWidth   = 1
  ctx.beginPath()
  ctx.ellipse(0, top, rx, ry, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(0, bot, rx, ry, 0, 0, Math.PI * 2)
  ctx.stroke()
  // Side lines
  ctx.beginPath()
  ctx.moveTo(-rx, top)
  ctx.lineTo(-rx, bot)
  ctx.moveTo( rx, top)
  ctx.lineTo( rx, bot)
  ctx.stroke()

  ctx.restore()
}

/** Slightly darken a hex/rgb color string for cylinder bottom */
function adjustColor(color, delta) {
  // Just return a slightly-darkened overlay color
  return color // fallback — visual difference handled by ellipse fill on top
}

// ── Icon drawing functions ─────────────────────────────────────────────────────

function iconServer(ctx, S) {
  setIconStyle(ctx, S)
  const rows = [-S * 0.2, 0, S * 0.2]
  const bw   = S * 0.5
  const bh   = S * 0.13
  const br   = S * 0.03

  for (let i = 0; i < rows.length; i++) {
    const y = rows[i] - bh / 2
    ctx.beginPath()
    rr(ctx, -bw / 2, y, bw, bh, br)
    ctx.fill()
    ctx.stroke()

    // LED dot
    const ledColor = i === 1 ? '#4ade80' : '#6b7280'
    ctx.beginPath()
    ctx.arc(-bw / 2 + S * 0.06, rows[i], S * 0.03, 0, Math.PI * 2)
    ctx.fillStyle = ledColor
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.18)' // restore
  }
}

function iconDatabase(ctx, S) {
  setIconStyle(ctx, S)
  const rx  = S * 0.28, ry = S * 0.09
  const top = -S * 0.2, bot = S * 0.2

  // Shelves (visible half-ellipses)
  const shelves = [0, S * 0.1]
  for (const sy of shelves) {
    ctx.beginPath()
    ctx.ellipse(0, sy, rx, ry, 0, 0, Math.PI)
    ctx.stroke()
  }
}

function iconCache(ctx, S) {
  iconDatabase(ctx, S)
  // Lightning bolt overlay
  setIconStyle(ctx, S)
  ctx.beginPath()
  ctx.moveTo( S * 0.06, -S * 0.18)
  ctx.lineTo(-S * 0.04,  0)
  ctx.lineTo( S * 0.04,  0)
  ctx.lineTo(-S * 0.06,  S * 0.18)
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'
  ctx.lineWidth   = S * 0.05
  ctx.stroke()
}

function iconQueue(ctx, S) {
  setIconStyle(ctx, S)
  const qw = S * 0.6, qh = S * 0.35
  ctx.beginPath()
  rr(ctx, -qw / 2, -qh / 2, qw, qh, S * 0.04)
  ctx.fill()
  ctx.stroke()

  // 4 item rects inside
  const iw = S * 0.1, ih = S * 0.22
  const gap = S * 0.04
  const startX = -qw / 2 + S * 0.07
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    rr(ctx, startX + i * (iw + gap), -ih / 2, iw, ih, S * 0.02)
    ctx.fill()
    ctx.stroke()
  }

  // Arrow pointing right
  const ax = qw / 2 - S * 0.04
  ctx.beginPath()
  ctx.moveTo(ax - S * 0.08, 0)
  ctx.lineTo(ax + S * 0.04, 0)
  ctx.moveTo(ax,           -S * 0.05)
  ctx.lineTo(ax + S * 0.1,  0)
  ctx.lineTo(ax,            S * 0.05)
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'
  ctx.lineWidth   = S * 0.04
  ctx.stroke()
}

function iconLoadbalancer(ctx, S) {
  setIconStyle(ctx, S)
  // Triangle pointing down
  ctx.beginPath()
  ctx.moveTo(0, -S * 0.25)
  ctx.lineTo(-S * 0.28, S * 0.1)
  ctx.lineTo( S * 0.28, S * 0.1)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // 3 backend circles
  const bx = [-S * 0.2, 0, S * 0.2]
  const by  = S * 0.26
  const br  = S * 0.05
  for (const x of bx) {
    // Line from bottom-center of triangle
    ctx.beginPath()
    ctx.moveTo(0, S * 0.1)
    ctx.lineTo(x, by - br)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x, by, br, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
}

function iconCdn(ctx, S) {
  setIconStyle(ctx, S)
  const r = S * 0.28
  // Globe
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.stroke()
  // Latitude lines
  ctx.beginPath()
  ctx.ellipse(0, 0, r, r * 0.35, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(0, -r * 0.5, r * 0.87, r * 0.2, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(0, r * 0.5, r * 0.87, r * 0.2, 0, 0, Math.PI * 2)
  ctx.stroke()
  // Longitude
  ctx.beginPath()
  ctx.ellipse(0, 0, r * 0.4, r, 0, 0, Math.PI * 2)
  ctx.stroke()

  // Lightning bolt center
  ctx.beginPath()
  ctx.moveTo( S * 0.05, -S * 0.1)
  ctx.lineTo(-S * 0.03,  S * 0.02)
  ctx.lineTo( S * 0.03,  S * 0.02)
  ctx.lineTo(-S * 0.05,  S * 0.12)
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'
  ctx.lineWidth   = S * 0.04
  ctx.stroke()
}

function iconFirewall(ctx, S) {
  setIconStyle(ctx, S)
  const bw   = S * 0.5
  const rows = 3
  const brickH = S * 0.12
  const brickW = S * 0.16

  // Brick rows
  for (let row = 0; row < rows; row++) {
    const y      = -S * 0.2 + row * (brickH + S * 0.02) + S * 0.04
    const offset = row % 2 === 0 ? 0 : brickW / 2
    const count  = 3
    for (let col = 0; col < count; col++) {
      const x = -bw / 2 + offset + col * (brickW + S * 0.02)
      ctx.beginPath()
      rr(ctx, x, y, brickW, brickH, S * 0.02)
      ctx.fill()
      ctx.stroke()
    }
  }

  // Flame at top
  ctx.strokeStyle = 'rgba(255,160,50,0.9)'
  ctx.lineWidth   = S * 0.04
  ctx.beginPath()
  ctx.moveTo(-S * 0.12, -S * 0.2)
  ctx.quadraticCurveTo(-S * 0.18, -S * 0.32, -S * 0.06, -S * 0.28)
  ctx.quadraticCurveTo(0,          -S * 0.38, S * 0.06,  -S * 0.28)
  ctx.quadraticCurveTo(S * 0.18,  -S * 0.32,  S * 0.12,  -S * 0.2)
  ctx.stroke()
}

function iconGateway(ctx, S) {
  setIconStyle(ctx, S)
  const d = S * 0.3
  // 4 directional arrows
  const dirs = [
    [0, -d, 0, -1],
    [0,  d, 0,  1],
    [-d, 0, -1, 0],
    [ d, 0,  1, 0],
  ]
  for (const [tx, ty, dx, dy] of dirs) {
    const tip = S * 0.07
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(tx, ty)
    ctx.stroke()
    // Arrowhead
    ctx.beginPath()
    const perp = [-dy, dx]
    ctx.moveTo(tx, ty)
    ctx.lineTo(tx - dx * tip - perp[0] * tip * 0.5, ty - dy * tip - perp[1] * tip * 0.5)
    ctx.lineTo(tx - dx * tip + perp[0] * tip * 0.5, ty - dy * tip + perp[1] * tip * 0.5)
    ctx.closePath()
    ctx.fill()
  }
}

function iconContainer(ctx, S) {
  setIconStyle(ctx, S)
  const w  = S * 0.42, h = S * 0.32
  const dx = S * 0.12, dy = S * 0.1

  // Front face
  ctx.beginPath()
  ctx.rect(-w / 2, -h / 2 + dy / 2, w, h)
  ctx.stroke()

  // Top face (parallelogram)
  ctx.beginPath()
  ctx.moveTo(-w / 2,       -h / 2 + dy / 2)
  ctx.lineTo(-w / 2 + dx,  -h / 2 + dy / 2 - dy)
  ctx.lineTo( w / 2 + dx,  -h / 2 + dy / 2 - dy)
  ctx.lineTo( w / 2,       -h / 2 + dy / 2)
  ctx.closePath()
  ctx.stroke()

  // Right face
  ctx.beginPath()
  ctx.moveTo(w / 2,      -h / 2 + dy / 2)
  ctx.lineTo(w / 2 + dx, -h / 2 + dy / 2 - dy)
  ctx.lineTo(w / 2 + dx,  h / 2 + dy / 2 - dy)
  ctx.lineTo(w / 2,       h / 2 + dy / 2)
  ctx.closePath()
  ctx.stroke()
}

function iconPod(ctx, S) {
  setIconStyle(ctx, S)
  // Hexagon
  const r = S * 0.28
  ctx.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6
    const x = r * Math.cos(a), y = r * Math.sin(a)
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.stroke()

  // 3 small circles inside in triangle arrangement
  const ir  = S * 0.05
  const pts = [[0, -S * 0.12], [-S * 0.1, S * 0.06], [S * 0.1, S * 0.06]]
  for (const [px, py] of pts) {
    ctx.beginPath()
    ctx.arc(px, py, ir, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
}

function iconCluster(ctx, S) {
  setIconStyle(ctx, S)
  const center = [0, 0]
  const outers = [
    [0, -S * 0.16],
    [0,  S * 0.16],
    [-S * 0.16, 0],
    [ S * 0.16, 0],
  ]

  // Center circle
  ctx.beginPath()
  ctx.arc(0, 0, S * 0.08, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  // Outer circles + connecting lines
  for (const [ox, oy] of outers) {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(ox, oy)
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(ox, oy, S * 0.06, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
}

function iconInternet(ctx, S) {
  setIconStyle(ctx, S)
  const r = S * 0.27
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.stroke()
  // Equator
  ctx.beginPath()
  ctx.ellipse(0, 0, r, r * 0.3, 0, 0, Math.PI * 2)
  ctx.stroke()
  // Meridian
  ctx.beginPath()
  ctx.ellipse(0, 0, r * 0.3, r, 0, 0, Math.PI * 2)
  ctx.stroke()
  // Latitude lines
  for (const ly of [-S * 0.12, S * 0.12]) {
    const hw = Math.sqrt(Math.max(0, r * r - ly * ly))
    ctx.beginPath()
    ctx.ellipse(0, ly, hw, hw * 0.25, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
}

function iconRouter(ctx, S) {
  setIconStyle(ctx, S)
  // Center circle
  ctx.beginPath()
  ctx.arc(0, 0, S * 0.08, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  // 4 prominent directional arrows
  const d   = S * 0.28
  const tip = S * 0.09
  const dirs = [[0, -d], [0, d], [-d, 0], [d, 0]]
  for (const [tx, ty] of dirs) {
    const norm = Math.hypot(tx, ty)
    const dx = tx / norm, dy = ty / norm
    const perp = [-dy, dx]
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(tx - dx * tip * 1.5, ty - dy * tip * 1.5)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(tx, ty)
    ctx.lineTo(tx - dx * tip - perp[0] * tip * 0.6, ty - dy * tip - perp[1] * tip * 0.6)
    ctx.lineTo(tx - dx * tip + perp[0] * tip * 0.6, ty - dy * tip + perp[1] * tip * 0.6)
    ctx.closePath()
    ctx.fillStyle = 'rgba(255,255,255,0.75)'
    ctx.fill()
  }
}

function iconDns(ctx, S) {
  setIconStyle(ctx, S)
  // Magnifying glass
  const cr = S * 0.18
  ctx.beginPath()
  ctx.arc(-S * 0.05, -S * 0.05, cr, 0, Math.PI * 2)
  ctx.stroke()
  // Handle
  ctx.lineCap     = 'round'
  ctx.lineWidth   = S * 0.06
  const hx1 = -S * 0.05 + cr * Math.cos(Math.PI * 0.75)
  const hy1 = -S * 0.05 + cr * Math.sin(Math.PI * 0.75)
  ctx.beginPath()
  ctx.moveTo(hx1, hy1)
  ctx.lineTo(hx1 + S * 0.16 * Math.cos(Math.PI * 0.75),
             hy1 + S * 0.16 * Math.sin(Math.PI * 0.75))
  ctx.stroke()
}

function iconVpc(ctx, S) {
  setIconStyle(ctx, S)
  // 3 overlapping circles (cloud inside)
  const r = S * 0.1
  const pts = [[-S * 0.1, 0], [0, -S * 0.08], [S * 0.1, 0]]
  for (const [px, py] of pts) {
    ctx.beginPath()
    ctx.arc(px, py, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
}

function iconS3(ctx, S) {
  setIconStyle(ctx, S)
  const tw  = S * 0.5
  const bh  = S * 0.12
  const bot = S * 0.18

  // Top handle rect
  ctx.beginPath()
  rr(ctx, -tw / 2, -bot - bh * 2.2, tw, bh, S * 0.03)
  ctx.fill()
  ctx.stroke()

  // Bucket trapezoid
  ctx.beginPath()
  ctx.moveTo(-tw / 2,     -bot - bh)
  ctx.lineTo( tw / 2,     -bot - bh)
  ctx.lineTo( tw * 0.36,  -bot + S * 0.3)
  ctx.lineTo(-tw * 0.36,  -bot + S * 0.3)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Upward arrow
  ctx.beginPath()
  ctx.moveTo(0, -bot + S * 0.12)
  ctx.lineTo(0, -bot - S * 0.08)
  ctx.moveTo(-S * 0.07, -bot - S * 0.02)
  ctx.lineTo(0, -bot - S * 0.08)
  ctx.lineTo( S * 0.07, -bot - S * 0.02)
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'
  ctx.lineWidth   = S * 0.04
  ctx.stroke()
}

function iconLambda(ctx, S, cfg) {
  ctx.font         = `bold ${S * 0.5}px ${cfg.monoFont ?? 'monospace'}`
  ctx.fillStyle    = 'rgba(255,255,255,0.82)'
  ctx.textAlign    = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('λ', 0, S * 0.06)
}

function iconBrowser(ctx, S) {
  setIconStyle(ctx, S)
  const bw = S * 0.52, bh = S * 0.4
  const bx = -bw / 2, by = -bh / 2
  const barH = S * 0.1

  ctx.beginPath()
  rr(ctx, bx, by, bw, bh, S * 0.04)
  ctx.fill()
  ctx.stroke()

  // Top bar separator
  ctx.beginPath()
  ctx.moveTo(bx, by + barH)
  ctx.lineTo(bx + bw, by + barH)
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'
  ctx.lineWidth   = 1
  ctx.stroke()

  // Traffic lights
  const tlColors = ['#f87171', '#fbbf24', '#4ade80']
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.arc(bx + S * 0.06 + i * S * 0.07, by + barH / 2, S * 0.03, 0, Math.PI * 2)
    ctx.fillStyle = tlColors[i]
    ctx.fill()
  }

  // URL bar
  ctx.beginPath()
  rr(ctx, bx + S * 0.28, by + S * 0.02, bw - S * 0.34, barH - S * 0.04, S * 0.02)
  ctx.fillStyle = 'rgba(255,255,255,0.12)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'
  ctx.lineWidth   = 1
  ctx.stroke()

  // Content lines
  const lineY = by + barH + S * 0.07
  const lineW = [bw * 0.7, bw * 0.5, bw * 0.6]
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.moveTo(bx + S * 0.06, lineY + i * S * 0.08)
    ctx.lineTo(bx + S * 0.06 + lineW[i], lineY + i * S * 0.08)
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'
    ctx.lineWidth   = S * 0.03
    ctx.stroke()
  }
}

function iconMobile(ctx, S) {
  setIconStyle(ctx, S)
  const pw = S * 0.25, ph = S * 0.45
  const px = -pw / 2,  py = -ph / 2

  ctx.beginPath()
  rr(ctx, px, py, pw, ph, S * 0.06)
  ctx.fill()
  ctx.stroke()

  // Speaker
  ctx.beginPath()
  ctx.moveTo(-S * 0.06, py + S * 0.04)
  ctx.lineTo( S * 0.06, py + S * 0.04)
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'
  ctx.lineWidth   = S * 0.03
  ctx.stroke()

  // Home button
  ctx.beginPath()
  ctx.arc(0, py + ph - S * 0.06, S * 0.04, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'
  ctx.lineWidth   = S * 0.025
  ctx.stroke()

  // Screen lines
  const slTop = py + S * 0.1
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.moveTo(px + S * 0.04, slTop + i * S * 0.06)
    ctx.lineTo(px + pw - S * 0.04, slTop + i * S * 0.06)
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'
    ctx.lineWidth   = S * 0.025
    ctx.stroke()
  }
}

function iconDesktop(ctx, S) {
  setIconStyle(ctx, S)
  const mw = S * 0.5, mh = S * 0.34
  const mx = -mw / 2, my = -mh / 2 - S * 0.06

  // Monitor
  ctx.beginPath()
  rr(ctx, mx, my, mw, mh, S * 0.04)
  ctx.fill()
  ctx.stroke()

  // Status bar inside
  ctx.beginPath()
  ctx.moveTo(mx + S * 0.04, my + S * 0.06)
  ctx.lineTo(mx + mw - S * 0.04, my + S * 0.06)
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'
  ctx.lineWidth   = S * 0.025
  ctx.stroke()

  // Stand
  const sty = my + mh
  ctx.beginPath()
  ctx.rect(-S * 0.02, sty, S * 0.04, S * 0.1)
  ctx.fillStyle = 'rgba(255,255,255,0.25)'
  ctx.fill()

  // Base
  ctx.beginPath()
  ctx.rect(-S * 0.1, sty + S * 0.1, S * 0.2, S * 0.04)
  ctx.fill()
}

function iconUser(ctx, S) {
  setIconStyle(ctx, S)
  drawUserSilhouette(ctx, S, 0, 0)
}

function iconUsers(ctx, S) {
  setIconStyle(ctx, S)
  // Back user (slightly behind, left)
  ctx.save()
  ctx.globalAlpha *= 0.6
  drawUserSilhouette(ctx, S, -S * 0.1, 0)
  ctx.restore()
  setIconStyle(ctx, S)
  // Front user
  drawUserSilhouette(ctx, S, S * 0.05, 0)
}

function iconAdmin(ctx, S) {
  setIconStyle(ctx, S)
  drawUserSilhouette(ctx, S, 0, 0)
  // Star at top-right of head
  const sx = S * 0.1, sy = -S * 0.2
  const sr = S * 0.08
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const r = i % 2 === 0 ? sr : sr * 0.42
    const x = sx + r * Math.cos(a), y = sy + r * Math.sin(a)
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fillStyle = 'rgba(255,210,50,0.9)'
  ctx.fill()
}

function iconDeveloper(ctx, S, cfg) {
  setIconStyle(ctx, S)
  drawUserSilhouette(ctx, S, 0, 0)
  // </> text
  ctx.font         = `bold ${S * 0.15}px ${cfg.monoFont ?? 'monospace'}`
  ctx.fillStyle    = 'rgba(255,255,255,0.85)'
  ctx.textAlign    = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('</>', S * 0.1, -S * 0.05)
}

function iconMetrics(ctx, S) {
  setIconStyle(ctx, S)
  const barXs = [-S * 0.2, -S * 0.07, S * 0.07, S * 0.2]
  const barHs  = [S * 0.1,  S * 0.2,  S * 0.15, S * 0.28]
  const barW   = S * 0.08
  const baseY  = S * 0.2

  // Axis line
  ctx.beginPath()
  ctx.moveTo(-S * 0.25, baseY)
  ctx.lineTo( S * 0.25, baseY)
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'
  ctx.lineWidth   = S * 0.025
  ctx.stroke()

  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    rr(ctx, barXs[i] - barW / 2, baseY - barHs[i], barW, barHs[i], S * 0.02)
    ctx.fillStyle   = 'rgba(255,255,255,0.25)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'
    ctx.lineWidth   = S * 0.03
    ctx.stroke()
  }
}

function iconLogs(ctx, S) {
  setIconStyle(ctx, S)
  const widths = [S * 0.38, S * 0.3, S * 0.38, S * 0.22]
  const ys     = [-S * 0.18, -S * 0.06, S * 0.06, S * 0.18]
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.moveTo(-widths[i] / 2, ys[i])
    ctx.lineTo( widths[i] / 2, ys[i])
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'
    ctx.lineWidth   = S * 0.04
    ctx.stroke()
  }
}

function iconAlert(ctx, S, color) {
  setIconStyle(ctx, S)
  // Triangle
  ctx.beginPath()
  ctx.moveTo(0, -S * 0.28)
  ctx.lineTo(-S * 0.28,  S * 0.2)
  ctx.lineTo( S * 0.28,  S * 0.2)
  ctx.closePath()
  ctx.fillStyle   = color ? color + '55' : 'rgba(255,255,255,0.15)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'
  ctx.stroke()

  // Exclamation
  ctx.beginPath()
  ctx.moveTo(0, -S * 0.1)
  ctx.lineTo(0,  S * 0.05)
  ctx.strokeStyle = 'white'
  ctx.lineWidth   = S * 0.05
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, S * 0.14, S * 0.03, 0, Math.PI * 2)
  ctx.fillStyle = 'white'
  ctx.fill()
}

function iconDashboard(ctx, S) {
  setIconStyle(ctx, S)
  const cw  = S * 0.15, ch = S * 0.12
  const gap = S * 0.04
  const positions = [
    [-gap / 2 - cw, -gap / 2 - ch],
    [ gap / 2,      -gap / 2 - ch],
    [-gap / 2 - cw,  gap / 2],
    [ gap / 2,       gap / 2],
  ]

  for (let i = 0; i < 4; i++) {
    const [px, py] = positions[i]
    ctx.beginPath()
    rr(ctx, px, py, cw, ch, S * 0.02)
    ctx.fillStyle   = 'rgba(255,255,255,0.12)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'
    ctx.lineWidth   = S * 0.025
    ctx.stroke()

    // Mini line chart in first cell
    if (i === 0) {
      ctx.beginPath()
      ctx.moveTo(px + S * 0.02, py + ch - S * 0.03)
      ctx.lineTo(px + cw * 0.35, py + ch * 0.5)
      ctx.lineTo(px + cw * 0.65, py + ch * 0.7)
      ctx.lineTo(px + cw - S * 0.02, py + S * 0.02)
      ctx.strokeStyle = 'rgba(100,200,255,0.8)'
      ctx.lineWidth   = S * 0.025
      ctx.stroke()
    }
  }
}

function iconCustomSVG(ctx, S, svgStr) {
  // Placeholder: draw a "?" or simple marker
  ctx.font         = `bold ${S * 0.3}px sans-serif`
  ctx.fillStyle    = 'rgba(255,255,255,0.6)'
  ctx.textAlign    = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('?', 0, 0)
}

// ── Status dot + badge ─────────────────────────────────────────────────────────

const STATUS_COLORS = {
  online:  '#4ade80',
  offline: '#6b7280',
  warning: '#fbbf24',
  error:   '#f87171',
}

function drawStatusDot(ctx, S, status) {
  const color = STATUS_COLORS[status]
  if (!color) return
  const dotX = S * 0.38, dotY = -S * 0.38
  ctx.save()
  // Ring
  ctx.beginPath()
  ctx.arc(dotX, dotY, 6, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(0,0,0,0.5)'
  ctx.fill()
  // Dot
  ctx.beginPath()
  ctx.arc(dotX, dotY, 4, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  ctx.restore()
}

function drawBadge(ctx, S, badge, cfg) {
  if (!badge) return
  ctx.save()
  ctx.font         = `600 11px ${cfg.defaultFont}`
  ctx.textAlign    = 'center'
  ctx.textBaseline = 'middle'
  const tw  = ctx.measureText(badge).width
  const pw  = 6
  const bw  = tw + pw * 2
  const bh  = 16
  const bx  = S * 0.3
  const by  = -S * 0.42

  ctx.beginPath()
  rr(ctx, bx - bw / 2, by - bh / 2, bw, bh, bh / 2)
  ctx.fillStyle = 'white'
  ctx.fill()

  ctx.fillStyle = '#111'
  ctx.fillText(badge, bx, by)
  ctx.restore()
}

// ── Main export ────────────────────────────────────────────────────────────────

export function drawDiagram(ctx, el, cfg) {
  const { props = {}, color = '#3b82f6' } = el
  const {
    shape    = 'server',
    label,
    sublabel,
    size     = 'md',
    status,
    badge,
    glow     = false,
  } = props

  const baseSize = SIZES[size] ?? SIZES.md
  const S        = baseSize * (el.scale ?? 1)

  ctx.save()
  ctx.translate(el.x + (el.shakeX ?? 0), el.y)
  ctx.rotate(el.rotation ?? 0)

  // ── 1. Outer shape ──────────────────────────────────────────────────────────

  const circleOuter    = new Set(['user', 'users', 'admin', 'developer', 'internet'])
  const cylinderShapes = new Set(['database', 'cache'])
  const diamondShapes  = new Set(['gateway', 'router', 'dns'])
  const cloudShapes    = new Set(['awsCloud', 'gcpCloud', 'vpc'])

  if (cylinderShapes.has(shape)) {
    drawCylinderOuter(ctx, S, color, glow)
  } else {
    ctx.save()
    if (glow) {
      ctx.shadowColor = color
      ctx.shadowBlur  = 24
    }
    ctx.beginPath()

    if (circleOuter.has(shape)) {
      pathCircleOuter(ctx, S)
    } else if (diamondShapes.has(shape)) {
      pathDiamond(ctx, S)
    } else if (shape === 'awsCloud') {
      pathCloud(ctx, S, 'aws')
    } else if (shape === 'gcpCloud') {
      pathCloud(ctx, S, 'gcp')
    } else if (shape === 'vpc') {
      // Dashed rounded rect for vpc outer
      ctx.setLineDash([S * 0.04, S * 0.04])
      rr(ctx, -S * 0.5, -S * 0.5, S, S, S * 0.18)
    } else {
      // Default rounded rect
      pathRoundedRect(ctx, S)
    }

    ctx.fillStyle = color
    ctx.fill()

    // Subtle inner border
    if (shape !== 'vpc') {
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'
      ctx.lineWidth   = 1
      ctx.stroke()
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'
      ctx.lineWidth   = 1.5
      ctx.stroke()
      ctx.setLineDash([])
    }

    ctx.restore()
  }

  // ── 2. Icon — canvas fallback first, Lucide SVG on top once loaded ──────────

  ctx.save()
  // Always draw canvas icon so something shows immediately
  switch (shape) {
    case 'server':       iconServer(ctx, S);                     break
    case 'database':     iconDatabase(ctx, S);                   break
    case 'cache':        iconCache(ctx, S);                      break
    case 'queue':        iconQueue(ctx, S);                      break
    case 'loadbalancer': iconLoadbalancer(ctx, S);               break
    case 'cdn':          iconCdn(ctx, S);                        break
    case 'firewall':     iconFirewall(ctx, S);                   break
    case 'gateway':      iconGateway(ctx, S);                    break
    case 'container':    iconContainer(ctx, S);                  break
    case 'pod':          iconPod(ctx, S);                        break
    case 'cluster':      iconCluster(ctx, S);                    break
    case 'internet':     iconInternet(ctx, S);                   break
    case 'router':       iconRouter(ctx, S);                     break
    case 'dns':          iconDns(ctx, S);                        break
    case 'vpc':          iconVpc(ctx, S);                        break
    case 's3':           iconS3(ctx, S);                         break
    case 'lambda':       iconLambda(ctx, S, cfg);                break
    case 'awsCloud':     /* outer shape is the icon */           break
    case 'gcpCloud':     /* outer shape is the icon */           break
    case 'browser':      iconBrowser(ctx, S);                    break
    case 'mobile':       iconMobile(ctx, S);                     break
    case 'desktop':      iconDesktop(ctx, S);                    break
    case 'user':         iconUser(ctx, S);                       break
    case 'users':        iconUsers(ctx, S);                      break
    case 'admin':        iconAdmin(ctx, S);                      break
    case 'developer':    iconDeveloper(ctx, S, cfg);             break
    case 'metrics':      iconMetrics(ctx, S);                    break
    case 'logs':         iconLogs(ctx, S);                       break
    case 'alert':        iconAlert(ctx, S, color);               break
    case 'dashboard':    iconDashboard(ctx, S);                  break
    case 'customSVG':    iconCustomSVG(ctx, S, props.svg);       break
    default:             iconServer(ctx, S);                     break
  }
  // Overlay Lucide icon once fetched from CDN (replaces canvas drawing visually)
  tryLucideIcon(ctx, shape, S)
  ctx.restore()

  // ── 3. Label ────────────────────────────────────────────────────────────────

  const labelY = S * 0.55
  if (label) {
    ctx.save()
    ctx.font         = `600 14px ${cfg.defaultFont}`
    ctx.fillStyle    = 'white'
    ctx.textAlign    = 'center'
    ctx.textBaseline = 'top'
    ctx.shadowColor  = 'rgba(0,0,0,0.5)'
    ctx.shadowBlur   = 4
    ctx.fillText(label, 0, labelY)
    ctx.restore()
  }

  // ── 4. Sublabel ─────────────────────────────────────────────────────────────

  if (sublabel) {
    ctx.save()
    ctx.font         = `400 11px ${cfg.defaultFont}`
    ctx.fillStyle    = 'rgba(255,255,255,0.55)'
    ctx.textAlign    = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText(sublabel, 0, labelY + 20)
    ctx.restore()
  }

  // ── 5. Status dot ────────────────────────────────────────────────────────────

  if (status) {
    drawStatusDot(ctx, S, status)
  }

  // ── 6. Badge ─────────────────────────────────────────────────────────────────

  if (badge) {
    drawBadge(ctx, S, badge, cfg)
  }

  ctx.restore()
}
