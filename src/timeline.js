export const timeline = {
  events: [],
  clock: 0,
  config: {
    width: 1280,
    height: 720,
    background: '#0f0f23',
    defaultFont: "'Inter', 'SF Pro Display', system-ui, sans-serif",
    monoFont:    "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
    fps: 60,
  },
  plugins: [],
}

export function resetTimeline() {
  timeline.events = []
  timeline.clock  = 0
}
