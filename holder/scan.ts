import jsQR from 'jsqr'

// Frame data never leaves the page. Dispose the track even if permission arrives after cancellation.
export function scanQR(video: HTMLVideoElement, found: (text: string) => void, failed: () => void) {
  let stopped = false,
    stream: MediaStream | undefined,
    timer = 0
  const stop = () => {
    stopped = true
    window.clearTimeout(timer)
    stream?.getTracks().forEach(track => track.stop())
    video.srcObject = null
  }
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { willReadFrequently: true })
  function read() {
    if (stopped) return
    try {
      if (video.videoWidth && video.videoHeight && context) {
        const side = Math.min(video.videoWidth, video.videoHeight)
        canvas.width = canvas.height = Math.min(900, side)
        context.drawImage(
          video,
          (video.videoWidth - side) / 2,
          (video.videoHeight - side) / 2,
          side,
          side,
          0,
          0,
          canvas.width,
          canvas.height
        )
        const image = context.getImageData(0, 0, canvas.width, canvas.height)
        const result = jsQR(image.data, image.width, image.height, { inversionAttempts: 'dontInvert' })
        if (result) {
          stop()
          found(result.data)
          return
        }
      }
      timer = window.setTimeout(read, 150)
    } catch {
      stop()
      failed()
    }
  }
  async function start() {
    if (!context || !window.navigator.mediaDevices?.getUserMedia) throw Error()
    stream = await window.navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false
    })
    if (stopped) {
      stop()
      return
    }
    video.srcObject = stream
    await video.play()
    read()
  }
  void start().catch(() => {
    if (!stopped) {
      stop()
      failed()
    }
  })
  return stop
}
