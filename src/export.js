export function captureFrame(canvas, filename) {
  canvas.toBlob(blob => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
    URL.revokeObjectURL(a.href)
  }, 'image/png')
}

export function startRecording(canvas, opts = {}) {
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm'

  const stream   = canvas.captureStream(opts.fps ?? 60)
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: opts.bitrate ?? 8_000_000 })
  const chunks   = []

  recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data) }

  
  recorder.onstop = () => {
    const blob     = new Blob(chunks, { type: mimeType })
    const filename = opts.filename ?? 'animation.webm'
    const a        = document.createElement('a')
    a.href         = URL.createObjectURL(blob)
    a.download     = filename.replace(/\.(mp4|gif)$/i, '.webm')
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(a.href)
  }

  recorder.start()
  return recorder
}

export function stopRecording(recorder) {
  recorder.stop()
}
