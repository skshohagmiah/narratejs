// Lucide-static CDN icon loader (https://github.com/lucide-icons/lucide)
// Icons load async from CDN and are cached as HTMLImageElements.
// First frame shows canvas fallback; subsequent frames use the crisp SVG.

const cache   = new Map()   // key -> HTMLImageElement | null (null = failed)
const pending = new Set()   // keys being fetched

// Map NarrateJS diagram shape names → lucide icon slugs
export const LUCIDE_MAP = {
  server:       'server',
  database:     'database',
  cache:        'cpu',
  queue:        'list-ordered',
  loadbalancer: 'network',
  cdn:          'globe-2',
  firewall:     'shield',
  gateway:      'git-merge',
  container:    'box',
  pod:          'hexagon',
  cluster:      'share-2',
  internet:     'globe',
  router:       'router',
  dns:          'search',
  vpc:          'cloud',
  s3:           'archive',
  lambda:       'zap',
  awsCloud:     'cloud',
  gcpCloud:     'cloud',
  browser:      'chrome',
  mobile:       'smartphone',
  desktop:      'monitor',
  user:         'user',
  users:        'users',
  admin:        'user-cog',
  developer:    'code-2',
  metrics:      'bar-chart-2',
  logs:         'scroll',
  alert:        'alert-triangle',
  dashboard:    'layout-dashboard',
}

/**
 * Returns a cached HTMLImageElement for the icon, or null if still loading.
 * Kicks off a fetch on first call — the image appears on the next animation frame.
 */
export function getIcon(shape, color = 'rgba(255,255,255,0.85)') {
  const slug = LUCIDE_MAP[shape]
  if (!slug) return null

  const key = `${slug}::${color}`
  if (cache.has(key)) return cache.get(key)
  if (pending.has(key)) return null

  pending.add(key)
  fetch(`https://unpkg.com/lucide-static@latest/icons/${slug}.svg`)
    .then(r => r.text())
    .then(raw => {
      // Inject stroke color and ensure no fill interferes
      const svg = raw
        .replace(/<svg /, '<svg ')
        .replace(/stroke="[^"]*"/g, `stroke="${color}"`)
        .replace(/fill="[^"none][^"]*"/g, 'fill="none"')
      const blob = new Blob([svg], { type: 'image/svg+xml' })
      const url  = URL.createObjectURL(blob)
      const img  = new Image()
      img.onload = () => { cache.set(key, img); pending.delete(key); URL.revokeObjectURL(url) }
      img.onerror= () => { cache.set(key, null); pending.delete(key); URL.revokeObjectURL(url) }
      img.src = url
    })
    .catch(() => { cache.set(key, null); pending.delete(key) })

  return null
}

/** Pre-warm icons for a list of shape names (fire and forget). */
export function preloadIcons(shapes, color = 'rgba(255,255,255,0.85)') {
  shapes.forEach(s => getIcon(s, color))
}
