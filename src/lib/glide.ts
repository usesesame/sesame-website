let frame = 0
let onStop: (() => void) | undefined

export function stopGlide() {
  cancelAnimationFrame(frame)
  const done = onStop
  onStop = undefined
  done?.()
}

export function glideTo(top: number, done?: () => void) {
  stopGlide()
  onStop = done
  const from = window.scrollY
  const distance = top - from
  if (Math.abs(distance) < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, top)
    stopGlide()
    return
  }
  const duration = Math.min(960, 260 + 17 * Math.sqrt(Math.abs(distance)))
  const start = performance.now()
  const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2
  const step = (time: number) => {
    const progress = Math.min(1, Math.max(0, (time - start) / duration))
    window.scrollTo(0, from + distance * ease(progress))
    if (progress < 1) frame = requestAnimationFrame(step)
    else stopGlide()
  }
  frame = requestAnimationFrame(step)
}
