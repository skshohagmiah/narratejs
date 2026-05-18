export const timeline = {
  events: [],
  clock: 0,
  _lastAnimEnd: 0,
  config: {
    width: 1280,
    height: 720,
    background: '#0f0f23',
    defaultFont: "'Inter', 'SF Pro Display', system-ui, sans-serif",
    monoFont:    "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
    fps: 60,
    defaultAnimDuration: 0.65,
  },
  plugins: [],
}

export function resetTimeline() {
  timeline.events = []
  timeline.clock  = 0
  timeline._lastAnimEnd = 0
}
